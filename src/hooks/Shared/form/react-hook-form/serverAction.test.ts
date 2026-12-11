import { zodResolver } from '@hookform/resolvers/zod'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createFormControl, FormState } from 'react-hook-form'
import { z } from 'zod'
import { createServerActionRunner, ServerActionSubmission } from './serverAction'
import type { RHFServerState, UseRHFOptions } from './type'

const schema = z.object({ name: z.string().trim().min(1) })
type Values = z.output<typeof schema>
type State = RHFServerState<Values> & ({ success: false } | { success: true; customerId: number })
const initialState: State = { success: false }

function deferred<T>() {
  let resolve!: (value: T) => void
  const promise = new Promise<T>((done) => {
    resolve = done
  })
  return { promise, resolve }
}

function setup() {
  const form = createFormControl<Values>({ defaultValues: { name: 'Alice' }, resolver: zodResolver(schema) })
  let formState: Partial<FormState<Values>> = {}
  form.subscribe({
    formState: { errors: true },
    callback: (state) => {
      formState = state
    },
  })
  const submissions: ServerActionSubmission<State>[] = []
  const run = createServerActionRunner<Values, State>(initialState, form, (state) => submissions.push(state))
  return { form, run, submissions, getFormState: () => formState }
}

test('client validation prevents the action; valid submission awaits the action and typed success callback', async () => {
  const { form, run, submissions, getFormState } = setup()
  const response = deferred<State>()
  const started = deferred<void>()
  let calls = 0
  let createdId: number | undefined
  const options: UseRHFOptions<Values, State> = {
    initialActionState: initialState,
    serverAction: async (previous, values) => {
      assert.deepEqual(previous, initialState)
      assert.deepEqual(values, { name: 'Alice' })
      calls++
      started.resolve()
      return response.promise
    },
    onSuccess: (state) => {
      createdId = state.customerId
    },
  }
  form.setValue('name', '')
  await form.handleSubmit((values) => run(values, options))()
  assert.equal(calls, 0)
  assert.equal(submissions.length, 0)

  form.setValue('name', ' Alice ')
  const submission = form.handleSubmit((values) => run(values, options))()
  await started.promise
  assert.equal(getFormState().isSubmitting, true)
  assert.equal(submissions.at(-1)?.isPending, true)
  assert.equal(submissions.at(-1)?.actionSucceeded, false)
  assert.equal(createdId, undefined)

  response.resolve({ success: true, customerId: 42 })
  await submission
  assert.equal(createdId, 42)
  assert.equal(getFormState().isSubmitting, false)
  assert.equal(getFormState().isSubmitSuccessful, true)
  assert.equal(submissions.at(-1)?.actionSucceeded, true)
  assert.equal(submissions.at(-1)?.isPending, false)
  assert.equal(form.getValues('name'), ' Alice ', 'submission does not reset editable values')
})

test('concurrent calls share one mutation and invoke the success callback once', async () => {
  const { run } = setup()
  const response = deferred<State>()
  let calls = 0
  let callbacks = 0
  const options: UseRHFOptions<Values, State> = {
    initialActionState: initialState,
    serverAction: async () => {
      calls++
      return response.promise
    },
    onSuccess: () => {
      callbacks++
    },
  }
  const first = run({ name: 'Alice' }, options)
  const second = run({ name: 'Bob' }, options)
  assert.equal(first, second)
  await Promise.resolve()
  assert.equal(calls, 1)
  response.resolve({ success: true, customerId: 42 })
  await Promise.all([first, second])
  assert.equal(callbacks, 1)
})

test('submission stays pending until an asynchronous success callback finishes', async () => {
  const { run, submissions } = setup()
  const callbackStarted = deferred<void>()
  const callbackFinished = deferred<void>()
  const submission = run(
    { name: 'Alice' },
    {
      initialActionState: initialState,
      serverAction: async () => ({ success: true, customerId: 42 }),
      onSuccess: async () => {
        callbackStarted.resolve()
        await callbackFinished.promise
      },
    },
  )
  await callbackStarted.promise
  assert.equal(submissions.at(-1)?.isPending, true)
  callbackFinished.resolve()
  await submission
  assert.equal(submissions.at(-1)?.isPending, false)
  assert.equal(submissions.at(-1)?.actionSucceeded, true)
})

test('server validation errors reach RHF before submission finishes and previous result reaches the next action', async () => {
  const { form, run, submissions, getFormState } = setup()
  const failed: State = { success: false, fieldErrors: { name: ['Already exists', 'Choose another'] }, rootError: 'Cannot create customer' }
  let callbacks = 0
  const options: UseRHFOptions<Values, State> = {
    initialActionState: initialState,
    serverAction: async () => failed,
    onSuccess: () => {
      callbacks++
    },
  }
  await form.handleSubmit((values) => run(values, options))()
  assert.equal(form.getFieldState('name').error?.message, 'Already exists & Choose another')
  assert.equal(getFormState().errors?.root?.message, 'Cannot create customer')
  assert.equal(getFormState().isSubmitSuccessful, false)
  assert.equal(submissions.at(-1)?.actionSucceeded, false)
  assert.equal(callbacks, 0)

  await form.handleSubmit((values) =>
    run(values, {
      ...options,
      serverAction: async (previous) => {
        assert.equal(previous, failed)
        return { success: true, customerId: 42 }
      },
    }),
  )()
  assert.equal(getFormState().isSubmitSuccessful, true)
  assert.deepEqual(getFormState().errors, {})
  assert.equal(callbacks, 1)
})

test('an optional exception mapper produces a root error and allows retry after a failed request', async () => {
  const { form, run, submissions, getFormState } = setup()
  const failure = new Error('Offline')
  await form.handleSubmit((values) =>
    run(values, {
      initialActionState: initialState,
      serverAction: async () => {
        throw failure
      },
      onServerError: (error, values) => {
        assert.equal(error, failure)
        assert.deepEqual(values, { name: 'Alice' })
        return 'Please try again'
      },
    }),
  )()
  assert.equal(getFormState().errors?.root?.message, 'Please try again')
  assert.equal(getFormState().isSubmitSuccessful, false)
  assert.equal(submissions.at(-1)?.isPending, false)
  assert.equal(submissions.at(-1)?.actionSucceeded, false)
  const result = await run({ name: 'Alice' }, { initialActionState: initialState, serverAction: async () => ({ success: true, customerId: 42 }) })
  assert.equal(result?.success, true)
})

test('unhandled action exceptions propagate and release the pending guard', async () => {
  const { run, submissions } = setup()
  const failure = new Error('Unexpected')
  await assert.rejects(
    run(
      { name: 'Alice' },
      {
        initialActionState: initialState,
        serverAction: async () => {
          throw failure
        },
      },
    ),
    (error) => error === failure,
  )
  assert.equal(submissions.at(-1)?.isPending, false)
  assert.equal(submissions.at(-1)?.actionSucceeded, false)
})

test('success callback exceptions propagate without being mapped as action failures', async () => {
  const { run, submissions } = setup()
  const failure = new Error('Callback failed')
  let mapped = false
  await assert.rejects(
    run(
      { name: 'Alice' },
      {
        initialActionState: initialState,
        serverAction: async () => ({ success: true, customerId: 42 }),
        onSuccess: () => {
          throw failure
        },
        onServerError: () => {
          mapped = true
          return 'Mutation failed'
        },
      },
    ),
    (error) => error === failure,
  )
  assert.equal(mapped, false)
  assert.equal(submissions.at(-1)?.actionState.success, true)
  assert.equal(submissions.at(-1)?.isPending, false)
})

test('retry clears only errors owned by the runner, preserving newer client errors', async () => {
  const { form, run } = setup()
  await run({ name: 'Alice' }, { initialActionState: initialState, serverAction: async () => ({ success: false, fieldErrors: { name: ['Taken'] } }) })
  form.setError('name', { type: 'custom', message: 'Client validation failed' })
  await run({ name: 'Alice' }, { initialActionState: initialState, serverAction: async () => ({ success: true, customerId: 42 }) })
  assert.equal(form.getFieldState('name').error?.message, 'Client validation failed')
})
