'use client'

import { useState } from 'react'
import { MailIcon, SearchIcon, SendIcon } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Button } from '@/src/components/shadcn/button'
import { Checkbox } from '@/src/components/shadcn/checkbox'
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/src/components/shadcn/form'
import { Input } from '@/src/components/shadcn/input'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, InputGroupText, InputGroupTextarea } from '@/src/components/shadcn/input-group'
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from '@/src/components/shadcn/input-otp'
import { Label } from '@/src/components/shadcn/label'
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectSeparator, SelectTrigger, SelectValue } from '@/src/components/shadcn/select'
import { Slider } from '@/src/components/shadcn/slider'
import { Textarea } from '@/src/components/shadcn/textarea'
import { Toggle } from '@/src/components/shadcn/toggle'
import { ToggleGroup, ToggleGroupItem } from '@/src/components/shadcn/toggle-group'
import Field from '@/src/components/Shared/form/Field'
import FormFieldError from '@/src/components/Shared/form/FormFieldError'
import SharedInput from '@/src/components/Shared/form/Input'
import SearchableSelect from '@/src/components/Shared/form/Select'
import { Example, Stack } from './Example'

export function InputDemo() {
  return (
    <>
      <Example title='Input types'>
        <Stack>
          {(['text', 'email', 'password', 'number', 'date', 'time', 'search', 'file'] as const).map((type) => (
            <label key={type} className='grid gap-2 text-sm'>
              {type}
              <Input type={type} aria-label={`${type} input`} placeholder={type === 'email' ? 'name@example.com' : 'Enter a value'} />
            </label>
          ))}
        </Stack>
      </Example>
      <Example title='States'>
        <Stack>
          <Input aria-label='Populated input' defaultValue='A populated field' />
          <Input aria-label='Disabled input' disabled defaultValue='Disabled value' />
          <Input aria-label='Read-only input' readOnly defaultValue='Read-only value' />
          <Input aria-label='Invalid input' aria-invalid placeholder='Invalid value' />
        </Stack>
      </Example>
    </>
  )
}

export function TextareaDemo() {
  return (
    <Example title='Empty, populated, expanding, disabled, read-only and invalid'>
      <Stack>
        <Textarea aria-label='Empty textarea' placeholder='Write a note…' />
        <Textarea aria-label='Populated textarea' defaultValue={'A note with multiple lines.\nAdd more lines to inspect auto-resizing.'} />
        <Textarea aria-label='Disabled textarea' disabled defaultValue='Disabled content' />
        <Textarea aria-label='Read-only textarea' readOnly defaultValue='Read-only content' />
        <Textarea aria-label='Invalid textarea' aria-invalid placeholder='Invalid content' />
      </Stack>
    </Example>
  )
}

export function LabelDemo() {
  return (
    <Example title='Standard, required and disabled labels'>
      <Stack>
        <div className='grid gap-2'>
          <Label htmlFor='label-standard'>Display name</Label>
          <Input id='label-standard' placeholder='Alex Example' />
        </div>
        <div className='grid gap-2'>
          <Label htmlFor='label-required'>Email</Label>
          <Input id='label-required' type='email' required />
        </div>
        <div className='group grid gap-2' data-disabled='true'>
          <Label htmlFor='label-disabled'>Disabled label</Label>
          <Input id='label-disabled' disabled />
        </div>
      </Stack>
    </Example>
  )
}

export function CheckboxDemo() {
  return (
    <Example title='Selection and validation states'>
      {[
        { name: 'Unchecked', checked: false },
        { name: 'Checked', checked: true },
        { name: 'Indeterminate', checked: 'indeterminate' as const },
        { name: 'Disabled', checked: false, disabled: true },
        { name: 'Disabled checked', checked: true, disabled: true },
        { name: 'Invalid', checked: false, invalid: true },
      ].map((state) => (
        <label key={state.name} className='flex items-center gap-2 text-sm'>
          <Checkbox defaultChecked={state.checked} disabled={state.disabled} aria-invalid={state.invalid} />
          {state.name}
        </label>
      ))}
    </Example>
  )
}

export function SelectDemo() {
  return (
    <Example title='Sizes and states'>
      {(['Default', 'Small', 'Selected', 'Disabled', 'Invalid'] as const).map((state) => (
        <div key={state} className='space-y-2'>
          <p className='text-sm'>{state}</p>
          <Select disabled={state === 'Disabled'} defaultValue={state === 'Selected' ? 'vienna' : undefined}>
            <SelectTrigger size={state === 'Small' ? 'sm' : 'default'} aria-label={`${state} city`} aria-invalid={state === 'Invalid'}>
              <SelectValue placeholder='Choose a city' />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>Austria</SelectLabel>
                <SelectItem value='vienna'>Vienna</SelectItem>
                <SelectItem value='graz'>Graz</SelectItem>
                <SelectItem value='linz' disabled>
                  Linz (unavailable)
                </SelectItem>
              </SelectGroup>
              <SelectSeparator />
              <SelectGroup>
                <SelectLabel>Other cities</SelectLabel>
                {Array.from({ length: 15 }, (_, i) => (
                  <SelectItem key={i} value={`city-${i}`}>
                    Sample city {i + 1}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      ))}
    </Example>
  )
}

export function SliderDemo() {
  const [value, setValue] = useState([35])
  return (
    <>
      <Example title='Single, range and disabled'>
        <Stack>
          <Label>Value: {value[0]}</Label>
          <Slider aria-label='Single value' value={value} onValueChange={setValue} />
          <p>Range</p>
          <Slider aria-label='Range' defaultValue={[25, 75]} />
          <p>Disabled</p>
          <Slider aria-label='Disabled slider' defaultValue={[50]} disabled />
        </Stack>
      </Example>
      <Example title='Vertical'>
        <div className='h-48'>
          <Slider aria-label='Vertical value' orientation='vertical' defaultValue={[60]} />
        </div>
      </Example>
    </>
  )
}

export function OTPDemo() {
  return (
    <Example title='Empty, populated, disabled and invalid'>
      {['Empty', 'Populated', 'Disabled', 'Invalid'].map((state) => (
        <div key={state} className='space-y-2'>
          <p className='text-sm'>{state}</p>
          <InputOTP aria-label={`${state} one-time password`} maxLength={6} defaultValue={state === 'Populated' || state === 'Disabled' ? '123456' : ''} disabled={state === 'Disabled'}>
            <InputOTPGroup>
              {[0, 1, 2].map((i) => (
                <InputOTPSlot key={i} index={i} aria-invalid={state === 'Invalid'} />
              ))}
            </InputOTPGroup>
            <InputOTPSeparator />
            <InputOTPGroup>
              {[3, 4, 5].map((i) => (
                <InputOTPSlot key={i} index={i} aria-invalid={state === 'Invalid'} />
              ))}
            </InputOTPGroup>
          </InputOTP>
        </div>
      ))}
    </Example>
  )
}

export function InputGroupDemo() {
  return (
    <>
      <Example title='Inline addons and control states'>
        <Stack>
          <InputGroup>
            <InputGroupAddon>
              <SearchIcon />
            </InputGroupAddon>
            <InputGroupInput aria-label='Search' placeholder='Search…' />
            <InputGroupAddon align='inline-end'>
              <InputGroupText>⌘ K</InputGroupText>
            </InputGroupAddon>
          </InputGroup>
          <InputGroup>
            <InputGroupAddon>
              <MailIcon />
            </InputGroupAddon>
            <InputGroupInput aria-label='Email' placeholder='Email address' />
            <InputGroupAddon align='inline-end'>
              <InputGroupButton>Check</InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
          <InputGroup data-disabled='true'>
            <InputGroupInput aria-label='Disabled group' placeholder='Disabled' disabled />
            <InputGroupAddon align='inline-end'>
              <InputGroupButton disabled>Check</InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
          <InputGroup>
            <InputGroupInput aria-label='Invalid group' aria-invalid placeholder='Invalid input' />
          </InputGroup>
        </Stack>
      </Example>
      <Example title='Block addons and multiline content'>
        <Stack>
          <InputGroup>
            <InputGroupAddon align='block-start'>
              <InputGroupText>Message</InputGroupText>
            </InputGroupAddon>
            <InputGroupTextarea aria-label='Message' placeholder='Write a message…' />
            <InputGroupAddon align='block-end'>
              <InputGroupText>Sample conversation</InputGroupText>
              <InputGroupButton size='icon-sm' aria-label='Send sample message'>
                <SendIcon />
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </Stack>
      </Example>
      <Example title='Addon button sizes'>
        {(['xs', 'sm', 'icon-xs', 'icon-sm'] as const).map((size) => (
          <InputGroupButton key={size} size={size} aria-label={`Add (${size})`}>
            {size.startsWith('icon') ? <SendIcon /> : size}
          </InputGroupButton>
        ))}
      </Example>
    </>
  )
}

export function ToggleDemo() {
  return (
    <>
      {(['default', 'outline'] as const).map((variant) => (
        <Example key={variant} title={`${variant} variant`}>
          {(['xs', 'sm', 'default', 'lg'] as const).map((size) => (
            <Toggle key={size} variant={variant} size={size} aria-label={`${variant} ${size}`}>
              {size}
            </Toggle>
          ))}
          <Toggle variant={variant} defaultPressed>
            Selected
          </Toggle>
          <Toggle variant={variant} disabled>
            Disabled
          </Toggle>
          <Toggle variant={variant} disabled defaultPressed>
            Disabled selected
          </Toggle>
          <Toggle variant={variant} aria-invalid>
            Invalid
          </Toggle>
        </Example>
      ))}
    </>
  )
}

export function ToggleGroupDemo() {
  return (
    <>
      {(['default', 'outline'] as const).map((variant) => (
        <Example key={variant} title={`${variant} · single and multiple selection`}>
          <ToggleGroup type='single' variant={variant} defaultValue='left' aria-label='Alignment'>
            {['left', 'center', 'right'].map((value) => (
              <ToggleGroupItem key={value} value={value} aria-label={value}>
                {value}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <ToggleGroup type='multiple' variant={variant} defaultValue={['bold']} spacing={2} aria-label='Text style'>
            {['bold', 'italic', 'underline'].map((value) => (
              <ToggleGroupItem key={value} value={value} aria-label={value}>
                {value}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <ToggleGroup type='single' variant={variant} disabled defaultValue='a' aria-label='Disabled group'>
            <ToggleGroupItem value='a'>Disabled</ToggleGroupItem>
            <ToggleGroupItem value='b'>Other</ToggleGroupItem>
          </ToggleGroup>
        </Example>
      ))}
    </>
  )
}

export function FormDemo() {
  const form = useForm({ defaultValues: { email: '' } })
  const [saved, setSaved] = useState(false)
  return (
    <Example title='Submit an empty or invalid email to inspect validation'>
      <Stack>
        <Form {...form}>
          <form noValidate onSubmit={form.handleSubmit(() => setSaved(true))} className='space-y-4'>
            <FormField
              control={form.control}
              name='email'
              rules={{ required: 'Email is required.', pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email address.' } }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email address</FormLabel>
                  <FormControl>
                    <Input {...field} type='email' placeholder='alex@example.com' />
                  </FormControl>
                  <FormDescription>Sample form. Nothing is sent to a server.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type='submit'>Validate</Button>
            {saved && <p role='status'>Sample form is valid.</p>}
          </form>
        </Form>
      </Stack>
    </Example>
  )
}

export function SharedInputDemo() {
  return (
    <Example title='Shared input wrapper'>
      <Stack>
        <SharedInput aria-label='Shared empty input' />
        <SharedInput aria-label='Shared populated input' defaultValue='Sample value' />
        <SharedInput aria-label='Shared disabled input' disabled defaultValue='Disabled value' />
        <SharedInput aria-label='Shared read-only input' readOnly defaultValue='Read-only value' />
        <SharedInput aria-label='Shared invalid input' aria-invalid placeholder='Invalid value' />
      </Stack>
    </Example>
  )
}

const options = [
  { label: 'Vienna', value: 'vienna' },
  { label: 'Graz', value: 'graz' },
  { label: 'Linz', value: 'linz' },
]
export function SearchableSelectDemo() {
  const [selected, setSelected] = useState('None')
  return (
    <Example title='Search, create, loading, disabled and empty'>
      <SearchableSelect mode='basic' name='city' options={options} triggerPlaceholder='Search cities' onSelect={(option) => setSelected(option.label)} />
      <SearchableSelect
        mode='create'
        name='create-city'
        options={options}
        triggerPlaceholder='Search or create a city'
        onSelect={(option) => setSelected(option.label)}
        onCreate={(label) => ({ label, value: label.toLowerCase() })}
      />
      <SearchableSelect mode='basic' name='loading-city' options={options} isLoading onSelect={() => {}} />
      <SearchableSelect mode='basic' name='disabled-city' options={options} disabled defaultValue={options[1]} onSelect={() => {}} />
      <SearchableSelect mode='basic' name='empty-city' options={[]} notFoundText='No matching cities' onSelect={() => {}} />

      <p role='status'>Selected: {selected}</p>
    </Example>
  )
}

export function FieldDemo() {
  const form = useForm({ defaultValues: { name: '', notes: '', disabled: 'Disabled value', required: '' } })
  return (
    <Example title='Shared fields, descriptions and validation'>
      <Stack>
        <Form {...form}>
          <form className='grid gap-3' onSubmit={form.handleSubmit(() => {})}>
            <Field form={form} name='name' label='Display name' descriptions={{ name: 'Your public display name.' }} placeholder='Alex Example' />
            <Field form={form} name='notes' label='Notes' variant='textarea' placeholder='Add a note…' />
            <Field form={form} name='disabled' disabled label='Disabled field' />
            <Field form={form} name='required' label='Required field' required />
            <div className='flex flex-wrap gap-3'>
              <Button type='button' onClick={() => form.setError('name', { message: 'This display name is already in use.' })}>
                Show error
              </Button>
              <Button type='button' variant='secondary' onClick={() => form.clearErrors()}>
                Clear errors
              </Button>
            </div>
          </form>
        </Form>
      </Stack>
    </Example>
  )
}

export function FormFieldErrorDemo() {
  const errors = { name: { type: 'required', message: 'Please enter a name.' }, root: { type: 'server', message: 'Sample form could not be saved.' } }
  return (
    <Example title='Field and root errors'>
      <Stack>
        <FormFieldError field='name' errors={errors} />
        <FormFieldError field='name' errors={errors} showIcon />
        <FormFieldError field='root' errors={errors} showIcon />
      </Stack>
    </Example>
  )
}
