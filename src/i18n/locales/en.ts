//! Auto generated file, changes to this file will get replaced on next update
export default {
  Shared: {
    navigation_button_next: 'Next',
    navigation_button_previous: 'Previous',
    Timestamp: {
      'hour#one': '{count} hour',
      'hour#other': '{count} hours',
      'minute#one': '{count} minute',
      'minute#other': '{count} minutes',
      join_word: 'and',
      hour: '{count} hours',
      minute: '{count} minutes',
      'minute_label#one': 'minute',
      'minute_label#zero': 'minutes',
      'minute_label#other': 'minutes',
      minute_label: 'minutes'
    },
    jump_back_button_label: 'Jump back',
    Breadcrumbs: {
      root: 'Home',
      account: 'Account',
      'not-allowed': 'Not Allowed'
    }
  },
  Home: {},
  AccountPage: {
    title: 'Account Information',
    signout_button_label: 'Signout',
    signout_delete_notice: 'delete data',
    LinkAccountSection: {
      title: 'Link your Account',
      description: 'To keep your data after signing out or closing this tab, you can sign in through a social provider like Google or GitHub.'
    }
  },
  Components: {
    ConfirmationDialog: {
      default_title: 'Are you absolutely sure?',
      default_body: 'This action cannot be undone. This will permanently delete this element from your account and remove its data from our servers.',
      default_cancel_label: 'Cancel',
      default_confirm_label: 'Continue'
    },
    DataTable: {
      page_size_label: 'Rows per page',
      customize_columns_label_long: 'Customize Columns',
      customize_columns_label_short: 'Columns',
      no_results_label: 'No results.',
      Pagination: {
        selection_label: '{selected} of {total} rows selected.',
        current_page_label: 'Page {page} of {total}',
        sr_only: {
          go_first_page: 'Go to first page',
          go_next_page: 'Go to next page',
          go_previous_page: 'Go to previous page',
          go_last_page: 'Go to last page'
        }
      },
      Sorting: {
        ascending_order_title: 'Sorting rows in ascending order',
        ascending_order_label: 'Sort ascending',
        descending_order_title: 'Sorting rows in descending order',
        descending_order_label: 'Sort descending',
        reset_sorting_label: 'Reset Sorting',
        reset_sorting_disabled_tooltip: 'This column is currently not being sorted.',
        dropdown_sr_only_trigger_label: 'Open sort menu',
        column_sort_button_aria_label: 'Sort by {columnId}'
      }
    },
    Field: {
      Input: {
        aria_label: '{name} input'
      }
    }
  },
  schemas: {
    Authentication: {
      email: {
        email_constraint_message: 'Please enter a valid email address.'
      },
      password: {
        'min_constraint_message#one': 'The password must be at least {count} character long.',
        'min_constraint_message#other': 'The password must be at least {count} characters long.',
        min_constraint_message: 'The password must be at least {count} characters long.'
      },
      name: {
        'min_constraint_message#one': 'The name must be at least {count} character long.',
        'min_constraint_message#other': 'The name must be at least {count} characters long.',
        min_constraint_message: 'The name must be at least {count} characters long.'
      }
    },
    Shared: {
      date_nan_time: 'Invalid date value provided',
      number: {
        positive: 'Number must be greater than 0'
      }
    }
  }
} as const
