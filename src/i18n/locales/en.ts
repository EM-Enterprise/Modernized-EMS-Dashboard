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
      'not-allowed': 'Not Allowed',
      orders: 'Orders'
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
    Sidebar: {
      home: 'Home',
      orders: 'Orders'
    },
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
    },
    Customer: {
      required: 'Please fill in “{field}” before creating the customer.',
      text: 'Please enter text in “{field}”.',
      maxLength: 'Please shorten “{field}” to {count} characters or fewer.',
      email: 'Please enter a valid email address, such as name@example.com, or leave this field empty.',
      country: 'Please select a supported country from the list.',
      nameOrCompany: 'Please enter a last name or a company name. At least one is required.',
      salutation: 'Please select Mr, Ms, or None.'
    }
  },
  Orders: {
    title: 'Onlineshop Orders',
    description: 'Orders from your WooCommerce store, newest first.',
    loadError: 'Orders could not be loaded. Please reload the page to try again.',
    all: 'All',
    unfulfilled: 'Not yet shipped',
    unpaid: 'Unpaid',
    open: 'Open',
    closed: 'Closed',
    localDelivery: 'Local Delivery',
    viewOrder: 'View details for order #{number}',
    viewOrderDetails: 'View order details',
    orderId: 'Order ID',
    customer: 'Customer',
    total: 'Total',
    items: 'Items',
    orderDate: 'Order Date',
    payment: 'Payment',
    paymentMethod: 'Payment Method',
    fulfillment: 'Fulfillment',
    trackingNumber: 'Tracking Number',
    openTracking: 'Track shipment {number} (opens in a new tab)',
    paid: 'Success',
    pending: 'Pending',
    failed: 'Failed',
    refunded: 'Refunded',
    cancelled: 'Cancelled',
    fulfilled: 'In transit',
    delivered: 'Delivered',
    noShipping: 'No shipping needed',
    partial: 'Partially shipped',
    ready: 'Ready to ship',
    trash: 'Deleted',
    guest: 'Guest',
    'itemCount#one': '{count} item',
    'itemCount#other': '{count} items',
    itemCount: '{count} items',
    search: 'Search orders…',
    columns: 'Customize columns',
    views: 'Order views',
    clearFilters: 'Clear filters',
    sortBy: 'Sort by {column}',
    noMatches: 'No matching orders',
    adjustFilters: 'Try a different search or clear your filters.',
    empty: 'No orders yet',
    emptyDescription: 'New orders will appear here when customers place them.',
    showing: 'Matches: {count} · Loaded orders: {total}',
    completed: 'Completed',
    processing: 'Processing',
    onHold: 'On hold',
    customerDescription: 'Orders for customer #{id}, newest first.',
    loadingMore: 'Loading more orders…',
    loadMore: 'Load more orders',
    loadMoreError: 'More orders could not be loaded.',
    retry: 'Try again',
    allLoaded: 'All orders loaded',
    searchLoaded: 'Filters apply to loaded orders. Use “Load next 20 orders” to search more.',
    showingAll: 'Matches across all orders: {count}',
    noMatchesLoaded: 'No matches in {count} loaded orders',
    loadNextBatch: 'Load next 20 orders',
    customerFilter: 'Orders for {customer}'
  },
  OrderDetails: {
    title: 'Order #{number}',
    placedOn: 'Placed on',
    allOrders: 'All orders',
    orderedItems: 'Ordered items · {count}',
    product: 'Product',
    unitPrice: 'Unit price',
    quantity: 'Qty',
    noItems: 'No items recorded for this order.',
    pricesExcludeTax: 'Item prices, discounts, fees, and shipping are shown before tax. Item totals include any discounts.',
    billingAddress: 'Billing address',
    shippingAddress: 'Shipping address',
    noAddress: 'No address provided.',
    timeline: 'Order timeline',
    eventCreated: 'Order placed',
    eventPaid: 'Payment confirmed',
    eventShipmentCreated: 'Shipment created',
    eventShipped: 'Order shipped',
    eventCompleted: 'Order completed',
    customerNote: 'Customer note',
    customerAccount: 'Customer #{id}',
    orderCount: 'Total orders',
    countIncludesCurrent: 'Includes this order and all order statuses.',
    previousOrder: 'Previous order',
    noPreviousOrder: 'No earlier orders for this customer.',
    historyUnavailable: 'Customer order history is temporarily unavailable.',
    guestHistory: 'Guest checkout. Order history is available for registered customer accounts.',
    viewCustomerOrders: 'View customer orders',
    paymentSummary: 'Payment summary',
    subtotal: 'Subtotal',
    discount: 'Discount',
    shipping: 'Shipping',
    fees: 'Fees',
    tax: 'Tax',
    shipmentTracking: 'Shipment tracking',
    noTracking: 'No tracking number has been added yet.',
    notFound: 'Order not found',
    notFoundDescription: 'This order does not exist or is no longer available.',
    loading: 'Loading order details…',
    register: {
      billing: 'Billing',
      shipping: 'Shipping',
      found: 'Registered',
      missing: 'Not registered',
      unavailable: 'Status unavailable',
      incomplete: 'Address incomplete',
      ambiguous: 'Multiple matches',
      checking: 'Checking…',
      foundDescription: 'A matching name and address exists in HelloCash.',
      missingDescription: 'No customer with this name and address was found in HelloCash.',
      unavailableDescription: 'The HelloCash lookup failed. Use Actions → Refresh to try again.',
      incompleteDescription: 'The name or address is incomplete, so a reliable match cannot be made.',
      ambiguousDescription: 'Several HelloCash customers match this name and address. Review the register before creating another customer.',
      customerReference: 'HelloCash customer #{id}. Name and address match.',
      invoiceLabel: 'HelloCash invoice',
      parked: 'Parked',
      notParked: 'Not parked',
      invoiceReference: 'Parked invoice: {names}',
      invoiceMissingDescription: 'No open parked invoice was found with this order ID in its title.',
      bothMissingDescription: 'No HelloCash customer matches the billing or shipping name and address.',
      unconfirmed: 'Not verified',
      customerUnconfirmedDescription: 'A reliable HelloCash customer match could not be confirmed. Check the address details or refresh the register status.'
    }
  },
  OrderActions: {
    menu: 'Actions',
    customers_section_title: 'Customer',
    invoices_section_title: 'Invoice',
    draftInvoice: 'Draft invoice',
    createCustomer: 'Create customer in hellocash',
    parkInvoice: 'Park invoice',
    refreshStatus: 'Refresh',
    createCustomer_card_label: 'Register customer',
    parkInvoice_card_label: 'Register invoice',
    notChecked: 'Not yet',
    placeholder: '{action} — order #{number}. This is a placeholder; no register action has been performed.',
    customerCreated: 'Created (#{id})',
    customerDialog: {
      title: 'Create helloCash customer',
      description: 'Choose an address, then review and edit the customer details before creating the customer in helloCash. Changes apply only to the new customer.',
      chooseAddress: 'Address to use',
      identical: 'Billing and shipping addresses are identical.',
      combinedAddress: 'Billing and shipping address',
      billing: 'Billing address',
      shipping: 'Shipping address',
      emptyAddress: 'No address provided. You can enter the details below.',
      editAddress: 'Customer details',
      first_name: 'First name',
      last_name: 'Last name',
      company_name: 'Company',
      street: 'Street / address lines',
      house_number: 'House number (if separate)',
      postal_code: 'Postal code',
      city: 'City',
      state: 'State / province',
      email: 'Email',
      phone_number: 'Phone',
      country_code: 'Country',
      chooseCountry: 'Select a supported country',
      requirements: 'A last name or company and a supported country are required. If provided, the email must be valid.',
      cancel: 'Cancel',
      submit: 'Create customer',
      creating: 'Creating…',
      success: 'helloCash customer #{id} created.',
      invalid: 'Please check the customer details and supported country.',
      failed: 'Customer creation could not be confirmed. Check helloCash before trying again to avoid creating a duplicate.',
      salutation: 'Salutation',
      salutations: {
        none: 'None',
        Herr: 'Mr',
        Frau: 'Ms'
      },
      duplicate: 'A customer with this already exists in helloCash. No new customer was created.',
      lookupFailed: 'Existing customers could not be checked. No customer was created. Please try again.',
      alreadyRegistered: 'Already registered in HelloCash'
    },
    refreshing: 'Refreshing…',
    registerRefreshFailed: 'HelloCash status could not be refreshed.',
    invoiceDialog: {
      title: 'Park invoice',
      description: 'Review the product links to helloCash. Prices, discounts, shipping and fees are taken from the order. Manual links apply to this invoice.',
      loading: 'Loading helloCash products…',
      mapped: 'Linked',
      unmapped: 'Not linked',
      selectProduct: 'helloCash product for {name}',
      noLink: 'No product linked',
      confirmUnmapped: 'Include {count} unlinked products as invoice positions without a helloCash article link.',
      empty: 'This order has no products to park.',
      loadFailed: 'Products could not be loaded. Please try again.',
      invalid: 'The order or product selection is no longer valid, or its totals cannot be represented. Reopen the dialog to review the current order.',
      duplicate: 'A parked invoice already exists for this order. Refresh the order status.',
      lookupFailed: 'Existing parked invoices could not be checked. Please try again.',
      failed: 'Invoice creation could not be confirmed. Check helloCash and refresh the order status before trying again to avoid a duplicate.',
      success: 'Invoice parked in helloCash.',
      cancel: 'Cancel',
      retry: 'Retry',
      submit: 'Park invoice',
      submitting: 'Parking invoice…'
    }
  }
} as const
