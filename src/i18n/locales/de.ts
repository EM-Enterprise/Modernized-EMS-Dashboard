//! Auto generated file, changes to this file will get replaced on next update
export default {
  Shared: {
    navigation_button_next: 'Weiter',
    navigation_button_previous: 'Zurück',
    Timestamp: {
      'hour#one': '{count} stunde',
      'hour#other': '{count} stunden',
      'minute#one': '{count} minute',
      'minute#other': '{count} minuten',
      join_word: 'und',
      hour: '{count} stunden',
      minute: '{count} minuten',
      'minute_label#one': 'minute',
      'minute_label#zero': 'minuten',
      'minute_label#other': 'minuten',
      minute_label: 'minuten'
    },
    jump_back_button_label: 'Bearbeiten',
    Breadcrumbs: {
      root: 'Home',
      account: 'Account',
      'not-allowed': 'Nicht erlaubt',
      orders: 'Bestellungen'
    }
  },
  Home: {},
  Components: {
    Sidebar: {
      home: 'Startseite',
      orders: 'Bestellungen',
      showcase: 'Komponenten Vorschau'
    },
    ConfirmationDialog: {
      default_title: 'Bist du absolut sicher?',
      default_body: 'Diese Aktion kann nicht rückgängig gemacht werden. \n' +
        'Dadurch wird dieses Element dauerhaft aus Ihrem Konto gelöscht und seine Daten von unseren Servern entfernt.',
      default_cancel_label: 'Abbrechen',
      default_confirm_label: 'Weiter'
    },
    DataTable: {
      Pagination: {
        current_page_label: 'Seite {page} von {total}',
        selection_label: '{selected} von {total} Zeilen ausgewählt.',
        sr_only: {
          go_first_page: 'Gehe zur ersten Seite',
          go_last_page: 'Gehe zur letzten Seite',
          go_next_page: 'Gehe zur nächsten Seite',
          go_previous_page: 'Gehe zur vorherigen Seite'
        }
      },
      customize_columns_label_long: 'Spalten anpassen',
      customize_columns_label_short: 'Spalten',
      no_results_label: 'Keine Ergebnisse.',
      page_size_label: 'Zeilen pro Seite',
      Sorting: {
        ascending_order_label: 'Aufsteigend sortieren',
        ascending_order_title: 'Zeilen in aufsteigender Reihenfolge sortieren',
        descending_order_label: 'Absteigend sortieren',
        descending_order_title: 'Zeilen in absteigender Reihenfolge sortieren',
        reset_sorting_label: 'Sortierung entfernen',
        reset_sorting_disabled_tooltip: 'Diese Spalte wird derzeit nicht sortiert.',
        column_sort_button_aria_label: 'Sortieren nach {columnId}',
        dropdown_sr_only_trigger_label: 'Sortiermenü öffnen'
      }
    },
    Field: {
      Input: {
        aria_label: '{name} eingabe'
      }
    }
  },
  AccountPage: {
    LinkAccountSection: {
      description: 'Um Ihre Daten nach dem Abmelden oder Schließen dieses Tabs zu behalten, können Sie sich über einen sozialen Anbieter wie Google oder GitHub anmelden.',
      title: 'Verknüpfen Sie Ihr Konto'
    },
    signout_button_label: 'Abmelden',
    signout_delete_notice: 'Daten löschen',
    title: 'Kontoinformationen'
  },
  schemas: {
    Authentication: {
      email: {
        email_constraint_message: 'Bitte geben Sie eine gültige E-Mail-Adresse ein.'
      },
      password: {
        'min_constraint_message#one': 'Das Passwort muss mindestens {count} Zeichen lang sein.',
        'min_constraint_message#other': 'Das Passwort muss mindestens {count} Zeichen lang sein.',
        min_constraint_message: 'Das Passwort muss mindestens {count} Zeichen lang sein.'
      },
      name: {
        'min_constraint_message#one': 'Der Name muss mindestens {count} Zeichen lang sein.',
        'min_constraint_message#other': 'Der Name muss mindestens {count} Zeichen lang sein.',
        min_constraint_message: 'Der Name muss mindestens {count} Zeichen lang sein.'
      }
    },
    Shared: {
      date_nan_time: 'Ungültiger Datumswert angegeben',
      number: {
        positive: 'Diese Zahl muss größer als 0 sein'
      }
    },
    Customer: {
      required: 'Bitte fülle „{field}“ aus, bevor du den Kunden anlegst.',
      text: 'Bitte gib in „{field}“ einen Text ein.',
      maxLength: 'Bitte kürze „{field}“ auf höchstens {count} Zeichen.',
      email: 'Bitte gib eine gültige E-Mail-Adresse ein, zum Beispiel name@example.com, oder lass das Feld leer.',
      country: 'Bitte wähle ein Land aus der Liste aus.',
      nameOrCompany: 'Bitte gib einen Nachnamen oder einen Firmennamen ein. Mindestens eine der beiden Angaben ist erforderlich.',
      salutation: 'Bitte wähle Herr, Frau oder Keine aus.'
    }
  },
  Orders: {
    title: 'Onlineshop-Bestellungen',
    description: 'Bestellungen aus deinem WooCommerce-Shop, neueste zuerst.',
    loadError: 'Die Bestellungen konnten nicht geladen werden. Bitte lade die Seite erneut.',
    all: 'Alle',
    unfulfilled: 'Nicht versendet',
    unpaid: 'Unbezahlt',
    open: 'Offen',
    closed: 'Abgeschlossen',
    localDelivery: 'Lokale Lieferung',
    viewOrder: 'Details zu Bestellung #{number} anzeigen',
    viewOrderDetails: 'Bestelldetails anzeigen',
    orderId: 'Bestellnummer',
    customer: 'Kunde',
    total: 'Gesamt',
    items: 'Artikel',
    orderDate: 'Bestelldatum',
    payment: 'Zahlung',
    paymentMethod: 'Zahlungsart',
    fulfillment: 'Versandstatus',
    trackingNumber: 'Sendungsnummer',
    openTracking: 'Sendung {number} verfolgen (öffnet in einem neuen Tab)',
    paid: 'Bezahlt',
    pending: 'Ausstehend',
    failed: 'Fehlgeschlagen',
    refunded: 'Erstattet',
    cancelled: 'Storniert',
    fulfilled: 'Versendet',
    delivered: 'Zugestellt',
    noShipping: 'Kein Versand nötig',
    partial: 'Teilweise versendet',
    ready: 'Versandbereit',
    trash: 'Gelöscht',
    guest: 'Gast',
    'itemCount#one': '{count} Artikel',
    'itemCount#other': '{count} Artikel',
    itemCount: '{count} Artikel',
    search: 'Bestellungen suchen…',
    columns: 'Spalten anpassen',
    views: 'Bestellansichten',
    clearFilters: 'Filter zurücksetzen',
    sortBy: 'Nach {column} sortieren',
    noMatches: 'Keine passenden Bestellungen',
    adjustFilters: 'Versuche eine andere Suche oder setze die Filter zurück.',
    empty: 'Noch keine Bestellungen',
    emptyDescription: 'Neue Bestellungen erscheinen hier, sobald Kunden bestellen.',
    showing: 'Treffer: {count} · Geladene Bestellungen: {total}',
    completed: 'Abgeschlossen',
    processing: 'In Bearbeitung',
    onHold: 'Wartend',
    customerDescription: 'Bestellungen von Kunde #{id}, neueste zuerst.',
    loadingMore: 'Weitere Bestellungen werden geladen…',
    loadMore: 'Weitere Bestellungen laden',
    loadMoreError: 'Weitere Bestellungen konnten nicht geladen werden.',
    retry: 'Erneut versuchen',
    allLoaded: 'Alle Bestellungen geladen',
    searchLoaded: 'Filter gelten für geladene Bestellungen. Mit „Nächste 20 Bestellungen laden“ kannst du weitersuchen.',
    showingAll: 'Treffer in allen Bestellungen: {count}',
    noMatchesLoaded: 'Keine Treffer in {count} geladenen Bestellungen',
    loadNextBatch: 'Nächste 20 Bestellungen laden',
    customerFilter: 'Bestellungen von {customer}'
  },
  OrderDetails: {
    title: 'Bestellung #{number}',
    placedOn: 'Bestellt am',
    allOrders: 'Alle Bestellungen',
    orderedItems: 'Bestellte Artikel · {count}',
    product: 'Produkt',
    unitPrice: 'Stückpreis',
    quantity: 'Anzahl',
    noItems: 'Für diese Bestellung sind keine Artikel erfasst.',
    pricesExcludeTax: 'Artikelpreise, Rabatte, Gebühren und Versand werden ohne Steuern angezeigt. Die Artikelsummen enthalten bereits alle Rabatte.',
    billingAddress: 'Rechnungsadresse',
    shippingAddress: 'Lieferadresse',
    noAddress: 'Keine Adresse angegeben.',
    timeline: 'Bestellverlauf',
    eventCreated: 'Bestellung aufgegeben',
    eventPaid: 'Zahlung bestätigt',
    eventShipmentCreated: 'Sendung angelegt',
    eventShipped: 'Bestellung versendet',
    eventCompleted: 'Bestellung abgeschlossen',
    customerNote: 'Kundennotiz',
    customerAccount: 'Kunde #{id}',
    orderCount: 'Bestellungen insgesamt',
    countIncludesCurrent: 'Inklusive dieser Bestellung und aller Bestellstatus.',
    previousOrder: 'Vorherige Bestellung',
    noPreviousOrder: 'Keine früheren Bestellungen für diesen Kunden.',
    historyUnavailable: 'Die Bestellhistorie ist vorübergehend nicht verfügbar.',
    guestHistory: 'Gastbestellung. Die Bestellhistorie ist für registrierte Kundenkonten verfügbar.',
    viewCustomerOrders: 'Bestellungen des Kunden anzeigen',
    paymentSummary: 'Zahlungsübersicht',
    subtotal: 'Zwischensumme',
    discount: 'Rabatt',
    shipping: 'Versand',
    fees: 'Gebühren',
    tax: 'Steuern',
    shipmentTracking: 'Sendungsverfolgung',
    noTracking: 'Es wurde noch keine Sendungsnummer hinzugefügt.',
    notFound: 'Bestellung nicht gefunden',
    notFoundDescription: 'Diese Bestellung existiert nicht oder ist nicht mehr verfügbar.',
    loading: 'Bestelldetails werden geladen…',
    register: {
      billing: 'Rechnung',
      shipping: 'Lieferung',
      found: 'Hellocash Kunde',
      missing: 'Kein Hellocash Kunde',
      unavailable: 'Status nicht verfügbar',
      incomplete: 'Adresse unvollständig',
      ambiguous: 'Mehrere Treffer',
      checking: 'Wird geprüft…',
      foundDescription: 'Ein passender Name mit dieser Adresse ist in HelloCash vorhanden.',
      missingDescription: 'Kein Kunde mit diesem Namen und dieser Adresse wurde in HelloCash gefunden.',
      unavailableDescription: 'Die HelloCash-Abfrage ist fehlgeschlagen. Versuche es über Aktionen → Aktualisieren erneut.',
      incompleteDescription: 'Name oder Adresse sind unvollständig. Ein zuverlässiger Abgleich ist nicht möglich.',
      ambiguousDescription: 'Mehrere HelloCash-Kunden passen zu diesem Namen und dieser Adresse. Prüfe die Kassa, bevor du einen weiteren Kunden anlegst.',
      customerReference: 'HelloCash-Kunde #{id}. Name und Adresse stimmen überein.',
      invoiceLabel: 'HelloCash-Rechnung',
      parked: 'Geparkt',
      notParked: 'Nicht geparkt',
      invoiceReference: 'Geparkte Rechnung: {names}',
      invoiceMissingDescription: 'Keine offene geparkte Rechnung mit dieser Bestell-ID im Titel gefunden.',
      bothMissingDescription: 'Kein HelloCash-Kunde passt zum Namen und zur Rechnungs- oder Lieferadresse.',
      unconfirmed: 'Nicht verifiziert',
      customerUnconfirmedDescription: 'Ein zuverlässiger HelloCash-Kundenabgleich konnte nicht bestätigt werden. Prüfe die Adressdaten oder aktualisiere den Kassenstatus.'
    }
  },
  OrderActions: {
    menu: 'Aktionen',
    customers_section_title: 'Kunde',
    invoices_section_title: 'Rechnung',
    draftInvoice: 'Rechnung parken',
    createCustomer: 'Kunde in Hellocash anlegen',
    parkInvoice: 'Rechnung parken',
    deleteParkedInvoice: 'Geparkte Rechnung {name} löschen',
    deleteParkedInvoiceFailed: 'Die geparkte Rechnung konnte nicht gelöscht werden. Bitte aktualisiere den Status vor einem erneuten Versuch.',
    refreshStatus: 'Aktualisieren',
    createCustomer_card_label: 'Hellocash Kunde',
    parkInvoice_card_label: 'Rechnung geparkt',
    notChecked: 'Nein',
    placeholder: '{action} — Bestellung #{number}. Dies ist ein Platzhalter; es wurde keine Kassenaktion ausgeführt.',
    customerCreated: 'Angelegt (#{id})',
    customerDialog: {
      title: 'HelloCash-Kunden anlegen',
      description: 'Wähle eine Adresse aus und prüfe oder bearbeite die Kundendaten, bevor du den Kunden in HelloCash anlegst. Änderungen gelten nur für den neuen Kunden.',
      chooseAddress: 'Zu verwendende Adresse',
      identical: 'Rechnungs- und Lieferadresse sind identisch.',
      combinedAddress: 'Rechnungs- und Lieferadresse',
      billing: 'Rechnungsadresse',
      shipping: 'Lieferadresse',
      emptyAddress: 'Keine Adresse vorhanden. Du kannst die Daten unten eingeben.',
      editAddress: 'Kundendaten',
      first_name: 'Vorname',
      last_name: 'Nachname',
      company_name: 'Firma',
      street: 'Straße / Adresszeilen',
      house_number: 'Hausnummer (falls separat)',
      postal_code: 'Postleitzahl',
      city: 'Ort',
      state: 'Bundesland / Provinz',
      email: 'E-Mail',
      phone_number: 'Telefon',
      country_code: 'Land',
      chooseCountry: 'Land auswählen',
      requirements: 'Ein Nachname oder eine Firma sowie ein Land sind erforderlich. Eine angegebene E-Mail-Adresse muss gültig sein.',
      cancel: 'Abbrechen',
      submit: 'Kunden anlegen',
      creating: 'Wird angelegt…',
      success: 'HelloCash-Kunde #{id} wurde angelegt.',
      invalid: 'Bitte prüfe die Kundendaten und das Land.',
      failed: 'Die Kundenanlage konnte nicht bestätigt werden. Prüfe HelloCash vor einem erneuten Versuch, um Duplikate zu vermeiden.',
      salutation: 'Anrede',
      salutations: {
        none: 'Keine',
        Herr: 'Herr',
        Frau: 'Frau'
      },
      duplicate: 'Dieser Kunde existiert bereits. Es wurde kein neuer Kunde angelegt.',
      lookupFailed: 'Vorhandene Kunden konnten nicht geprüft werden. Es wurde kein Kunde angelegt. Bitte versuche es erneut.',
      alreadyRegistered: 'Bereits in HelloCash registriert'
    },
    refreshing: 'Wird aktualisiert…',
    registerRefreshFailed: 'Der HelloCash-Status konnte nicht aktualisiert werden.',
    invoiceDialog: {
      title: 'Rechnung parken',
      description: 'Prüfen Sie die Produktzuordnungen zu helloCash. Preise, Rabatte, Versand und Gebühren werden aus der Bestellung übernommen. Manuelle Zuordnungen gelten für diese Rechnung.',
      loading: 'Produkte werden geladen',
      mapped: 'Zugeordnet',
      unmapped: 'Nicht zugeordnet',
      selectProduct: 'helloCash-Produkt für {name}',
      noLink: 'Kein Produkt zugeordnet',
      confirmUnmapped: '{count} nicht zugeordnete Produkte als Rechnungspositionen ohne helloCash-Artikelverknüpfung übernehmen.',
      empty: 'Diese Bestellung enthält keine Produkte zum Parken.',
      loadFailed: 'Produkte konnten nicht geladen werden. Bitte versuchen Sie es erneut.',
      invalid: 'Die Bestellung oder Produktauswahl ist nicht mehr gültig oder ihre Beträge können nicht abgebildet werden. Öffnen Sie den Dialog erneut, um die aktuelle Bestellung zu prüfen.',
      duplicate: 'Für diese Bestellung existiert bereits eine geparkte Rechnung. Aktualisieren Sie den Bestellstatus.',
      lookupFailed: 'Vorhandene geparkte Rechnungen konnten nicht geprüft werden. Bitte versuchen Sie es erneut.',
      failed: 'Die Rechnungserstellung konnte nicht bestätigt werden. Prüfen Sie helloCash und aktualisieren Sie den Bestellstatus, bevor Sie es erneut versuchen, um Duplikate zu vermeiden.',
      success: 'Rechnung in helloCash geparkt.',
      cancel: 'Abbrechen',
      retry: 'Erneut versuchen',
      submit: 'Rechnung parken',
      submitting: 'Rechnung wird geparkt…'
    }
  }
} as const
