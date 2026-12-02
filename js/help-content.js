// Help text for the Help page and the downloadable PDF guides (help/guide-<role>.pdf).
// Each section says which roles it is for, so every login only sees its own instructions.
// Edit here, then rebuild the PDFs (see README).
// Roles: admin, staff (warehouse), manager (head office), store_manager, store (shop tablet), inspector.

const ALL = ['admin', 'staff', 'manager', 'store_manager', 'store', 'inspector'];
const WAREHOUSE = ['admin', 'manager', 'staff'];
const HEAD_OFFICE = ['admin', 'manager'];
const SHOP = ['store_manager', 'store'];

export const HELP = [
  { title: 'Getting started', who: ALL, topics: [
    { q: 'Signing in', steps: [
      'Open chai-green-stock.vercel.app on a phone, tablet or computer.',
      'Type your email and password, then press Sign in.',
      'Forgotten your password? Type your email, press "Forgotten password?" and follow the email.'] },
    { q: 'Finding your way around', steps: [
      'The menu is on the left. On a phone, press ☰ at the top to open it.',
      'On a phone, the bar at the bottom has shortcuts to the pages you use most.',
      'You only see the pages for your job. If something is missing, speak to head office.',
      'Press Sign out at the top right when you finish on a shared device.'] },
    { q: 'Put the app on your home screen', steps: [
      'iPhone: open the app in Safari, press the Share button, then "Add to Home Screen".',
      'Android: open the app in Chrome, press ⋮, then "Add to Home screen".'] }
  ] },

  // ------------------------------------------------------------ warehouse
  { title: 'Your warehouse home page', who: WAREHOUSE, topics: [
    { q: 'What the home page shows', steps: [
      'Each big button is one job: Pack a shop order, Stock in, Stock out, Weekly stock check, Products & prices and Reorder.',
      'A yellow button with a number needs doing now, for example shop orders waiting to be packed.',
      'Underneath you can see what is out of stock, running low or going out of date.'] }
  ] },
  { title: 'Shop orders: pack and send', who: WAREHOUSE, topics: [
    { q: 'Packing an order', steps: [
      'Store managers send their orders from the app. New orders show under Shop orders to pack, with a number on the menu.',
      'Open the order and press Start packing. The store can then see it is being packed.',
      'Pack the items, then press Book out with Stock out. The items fill in for you.',
      'Change any quantity you cannot send in full, then finish the Stock out steps.'] }
  ] },
  { title: 'Stock in (a delivery has arrived)', who: WAREHOUSE, topics: [
    { q: 'Booking in a delivery', steps: [
      'Press Stock in.',
      'Step 1: choose the supplier, and the order to that supplier if there is one. Type the delivery note number.',
      'Step 2: scan each item. Check the quantity, the cost and the use-by date. No barcode? Press "Search by name".',
      'A barcode the app does not know? It asks you which product it is, or lets you add a new product.',
      'Step 3: take photos of the delivery and the delivery note, especially anything damaged.',
      'Step 4: press Book in delivery. The stock goes up straight away.'] }
  ] },
  { title: 'Stock out (sending stock to a store)', who: WAREHOUSE, topics: [
    { q: 'Booking stock out', steps: [
      'Press Stock out (or Book out with Stock out from a shop order).',
      'Step 1: choose the store it is going to.',
      'Step 2: scan each item going out and set the quantity.',
      'Step 3: take a photo, choose collection or delivery, type the name of the person collecting and ask them to sign.',
      'Step 4: press Book out. The stock goes down and the invoice is made for you.',
      'Press View / send invoice to email it to the store.'] }
  ] },
  { title: 'Stock checks', who: WAREHOUSE, topics: [
    { q: 'Weekly stock check', steps: [
      'Each week the app picks a group of products to count. Open Weekly stock check.',
      'Count each product on the list and type what you find, then press Finished — submit count.',
      'Check the differences, then press Approve & correct stock (or Send back for recount). Stock is corrected and the change is saved in Stock history.'] },
    { q: 'Full stock take', steps: [
      'Use Full stock take to count everything, for example at the end of the month.',
      'Count shelf by shelf and type what you find, then press Submit stock take.',
      'Approve it on the Weekly stock check page. Stock is corrected when it is approved.'] },
    { q: 'Write-off / adjust', steps: [
      'Use Write-off / adjust for anything damaged, out of date, lost or found.',
      'Choose the product, the amount and the reason, add a photo if you can, then save.'] }
  ] },
  { title: 'Products, cost and selling prices', who: WAREHOUSE, topics: [
    { q: 'Changing a cost or selling price', steps: [
      'Open Products & prices and tap the product.',
      'Prices is at the top of the form. Type the cost price (what we pay, without VAT).',
      'Type the selling price to franchise stores. Leave it blank to use cost plus the margin.',
      'Press Save changes.'] },
    { q: 'Adding a new product', steps: [
      'Open Products & prices and press + Add a product. Or scan it in at Stock in: the app offers to add it.',
      'Fill in the name, cost price, selling price, supplier and how it is counted (each, case, kg…).'] },
    { q: 'Who can see the prices', steps: [
      'Only the warehouse, head office and admin can see cost prices.',
      'Franchise store managers see only the selling price to their store. Company stores and shop tablets see no prices.'] }
  ] },
  { title: 'Reordering from suppliers', who: WAREHOUSE, topics: [
    { q: 'Ordering more stock', steps: [
      'Reorder lists what is running low and how much to order, grouped by supplier.',
      'Tick the items, check the quantities and press Create purchase order.',
      'Open the order under Orders to suppliers and press Email supplier.',
      'When the delivery arrives, press Receive delivery on the order (or choose the order at Stock in).'] }
  ] },
  { title: 'Invoices and delivery notes', who: WAREHOUSE, topics: [
    { q: 'Invoices', steps: [
      'An invoice is made every time stock is booked out. Open Invoices to print it or email it to the store.',
      'Only admin can mark an invoice paid or void it.'] },
    { q: 'Delivery notes', steps: [
      'Delivery notes lists everything sent to the stores, with the photos and signatures.'] }
  ] },

  // ------------------------------------------------------------ head office
  { title: 'Stores and food safety', who: HEAD_OFFICE, topics: [
    { q: 'All stores overview', steps: [
      'All stores overview shows every store\'s checks today, including any done too quickly (marked rushed).',
      'Tap a score to open that check\'s full record.'] },
    { q: 'Checks, records and checklists', steps: [
      'Today\'s checks: choose a store to see or do its checks.',
      'Safety records: every check done, who signed it and the score. Press Print to print or save as PDF.',
      'Checklists: change the questions in each check.'] },
    { q: 'Store teams', steps: [
      'Store teams: add or remove staff and their 4-digit PINs for any store.'] },
    { q: 'Recipes and the operations manual', steps: [
      'Recipes & allergens: press + New recipe or Edit to update a dish and its allergens.',
      'Operations manual: press + New page or Edit page to update it.'] }
  ] },
  { title: 'Marketing (head office)', who: HEAD_OFFICE, topics: [
    { q: 'Campaigns, requests and images', steps: [
      'Campaigns & promotions: press + Add a campaign to tell every store about it.',
      'Requests received: marketing requests from store managers, with a number on the menu.',
      'Images: upload the approved photos and artwork for the stores to download.'] }
  ] },

  // ------------------------------------------------------------ admin
  { title: 'Admin only', who: ['admin'], topics: [
    { q: 'Users', steps: [
      'New people sign up on the sign-in page with "New staff member". Open Users and press Switch on.',
      'Choose their job: Warehouse, Head office, Store manager, Shop tablet or EHO inspector. Store logins also need their store.'] },
    { q: 'Money', steps: [
      'Invoices: mark invoices paid or unpaid, void a wrong invoice, and press Export for accounts (CSV).',
      'The home page shows unpaid and overdue invoices.'] },
    { q: 'Stores and settings', steps: [
      'Stores: add a store, its invoice email and, for a franchise, any agreed margin.',
      'Settings: company details, invoice settings and the marketing email.'] }
  ] },

  // ------------------------------------------------------------ stores
  { title: 'Daily and monthly safety checks', who: SHOP, topics: [
    { q: 'Doing a check', steps: [
      'Open Today\'s checks. It shows each check (for example opening, midday and closing) and which are done.',
      'Press Start on the check you are doing.',
      'Choose your name and type your 4-digit PIN.',
      'Answer each question as you actually do it, one at a time. Answers given too quickly are flagged to head office as rushed.',
      'After the last question the check is signed with your name and saved in Safety records.'] },
    { q: 'Something is wrong (for example a fridge too warm)', steps: [
      'Answer truthfully. The app then asks what you did about it.',
      'Tap the action you took, or type it in the box. You can add a photo.',
      'Press Save what I did, and tell your manager straight away.'] }
  ] },
  { title: 'Ordering stock from the warehouse', who: ['store_manager'], topics: [
    { q: 'Placing an order', steps: [
      'Only the store manager orders stock. Open Order stock and press + New order.',
      'Search, or pick a category, and use + and − to set how many you need.',
      'Press Review order and check it.',
      'Add your name, the date you need it by and any notes, then press Send order to the warehouse.'] },
    { q: 'Following an order', steps: [
      'Order stock lists your orders: New, Being packed or Sent.',
      'You can cancel an order while it is still New. Once it is being packed, call the warehouse to change it.'] },
    { q: 'Prices (franchise stores)', steps: [
      'Franchise store managers see the price Chai Green charges their store on each item, and the total with VAT.',
      'Company-owned stores do not see prices.'] }
  ] },
  { title: 'Your store team and invoices', who: ['store_manager'], topics: [
    { q: 'Your store team', steps: [
      'Open Store team to add each member of staff and give them a 4-digit PIN.',
      'Staff use their PIN to sign the safety checks on the shop tablet.',
      'Remove people who leave so they can no longer sign checks.'] },
    { q: 'My invoices (franchise stores)', steps: [
      'Open My invoices to see every invoice from Chai Green, what is still to pay and what is overdue.',
      'Open an invoice to see the lines and VAT, or press Print / save PDF.'] }
  ] },
  { title: 'Records, recipes and the manual', who: SHOP, topics: [
    { q: 'Safety records', steps: [
      'Open Safety records to see every check done in your store, who signed it and the score.',
      'Open a record to see it in full. Press Print to print it or save it as a PDF.'] },
    { q: 'Recipes and allergens', steps: [
      'Open Recipes & allergens to see how each dish is made and the allergen chart.',
      'Always check the allergen chart before answering a customer\'s allergy question.'] },
    { q: 'Operations manual', steps: [
      'Open Operations manual and choose a page from the list. Press Print if you need a paper copy.'] }
  ] },
  { title: 'Marketing', who: ['store_manager'], topics: [
    { q: 'Campaigns and promotions', steps: [
      'Open Marketing to see upcoming campaigns and promotions from head office.',
      'A number on the menu shows new campaigns since you last looked.'] },
    { q: 'Asking for marketing help', steps: [
      'Open Marketing, then Make a request.',
      'Fill in your name, phone, email, when you need it, what it is for, the aim and any notes, then send it.',
      'Your own email may open with the request filled in. Press Send in your email to finish.'] },
    { q: 'Approved images', steps: [
      'Open Marketing, then Images, to download photos and artwork approved for use.'] }
  ] },
  { title: 'Marketing', who: ['store'], topics: [
    { q: 'Campaigns and images', steps: [
      'Open Marketing to see the campaigns and promotions running in store.',
      'Images has the approved photos and artwork.',
      'Need something from the marketing team? Ask your store manager.'] }
  ] },
  { title: 'Ordering stock', who: ['store'], topics: [
    { q: 'Who orders', steps: [
      'Only the store manager orders stock from the warehouse. Tell your manager what is running low.'] }
  ] },

  // ------------------------------------------------------------ inspector
  { title: 'Inspectors (Environmental Health)', who: ['inspector'], topics: [
    { q: 'What you can see', steps: [
      'You have read-only access to this store\'s food safety records, recipes and allergen chart.',
      'Open any record to see who signed it and when. Press Print to print it or save it as a PDF.'] }
  ] },

  { title: 'Need more help?', who: ALL, topics: [
    { q: 'Contact', steps: [
      'Store staff: speak to your store manager first.',
      'For anything else, contact Chai Green head office.'] }
  ] }
];

export const ROLE_NAMES = { admin: 'Admin', staff: 'Warehouse', manager: 'Head office', store_manager: 'Store manager', store: 'Shop tablet', inspector: 'Inspector' };

// The downloadable guide for each role.
export const GUIDE_FILE = role => `/help/guide-${role}.pdf`;
