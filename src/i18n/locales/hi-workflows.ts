export const HI_WORKFLOWS: Readonly<Record<string, string>> = {
  'Stock & procurement': 'स्टॉक और खरीद',
  'Open workspace': 'काम शुरू करें',
  Workspace: 'काम की जगह',
  'Archive this record?': 'इस रिकॉर्ड को बंद करें?',
  'Session expired or invalid credentials': 'फिर से लॉग इन करें और अपनी जानकारी जाँचें।',
  'Access denied': 'आपको इसकी अनुमति नहीं है।',
  'Request failed': 'काम पूरा नहीं हुआ। फिर कोशिश करें।',
  'API unavailable': 'सर्वर से संपर्क नहीं हो पाया।',
  'API connected': 'सर्वर से संपर्क हो गया।',
  'Check connection': 'कनेक्शन जाँचें',
  'Balance unavailable. Verify before submitting.': 'स्टॉक की जानकारी नहीं मिली। पहले स्टॉक जाँच लें।',
  'Create a new top-level warehouse, a zone inside a warehouse, or a bin/location inside a zone.':
    'नया वेयरहाउस बनाएँ या उसके अंदर स्टॉक रखने की जगह जोड़ें।',
  'Soft-archive an empty leaf location while preserving all historical movements and audit logs.':
    'खाली जगह बंद करें। उसका पुराना रिकॉर्ड सुरक्षित रहेगा।',
  'Add a new product SKU to the catalog so it can be stocked, priced by suppliers, and ordered.':
    'स्टॉक और ऑर्डर के लिए नया प्रोडक्ट जोड़ें।',
  'Update an existing product name, category, unit, or selling price (its original SKU stays locked).':
    'प्रोडक्ट का नाम, कैटेगरी, यूनिट या कीमत बदलें। SKU वही रहेगा।',
  'Configure safety, reorder, and maximum stock levels for a product in a specific warehouse.':
    'इस वेयरहाउस में प्रोडक्ट के लिए कम से कम, दोबारा मँगाने और ज़्यादा से ज़्यादा स्टॉक की सीमा तय करें।',
  'Register a new supplier with contact details and expected lead time in days.':
    'सप्लायर का संपर्क और डिलीवरी में लगने वाले दिन दर्ज करें।',
  'Update supplier contact information or adjust their lead time.':
    'सप्लायर का संपर्क या डिलीवरी में लगने वाले दिन बदलें।',
  'Set an effective-dated unit purchase price for a supplier and product.':
    'हर यूनिट की खरीद कीमत और उसके लागू होने की तारीख दर्ज करें।',
  'Return defective or unwanted units back to the supplier against previously received stock.':
    'जो माल पहले मिला था, उसमें से लौटाई जा रही मात्रा दर्ज करें।',
  'Cancel unshipped quantities for the selected sales order.':
    'ऑर्डर का वह हिस्सा रद्द करें जो अभी नहीं भेजा गया।',
  'Return previously shipped items for the selected sales order.': 'इस ऑर्डर में वापस आया माल दर्ज करें।',
  'Register a new customer with email and credit limit.': 'ग्राहक का ईमेल और उधार सीमा दर्ज करें।',
  'Update protected contact and credit details.': 'ग्राहक का संपर्क और उधार सीमा बदलें।',
  'Select an option or fill out the form below.': 'विकल्प चुनें या नीचे जानकारी भरें।',
  'Turnover is shipped units divided by average opening and closing units. Age is days since the latest positive movement.':
    'स्टॉक टर्नओवर में भेजी गई मात्रा की तुलना औसत स्टॉक से होती है। स्टॉक की उम्र आखिरी बार माल जुड़ने से गिनी जाती है।',
  'Units ordered, received and returned for orders sent in the selected period.':
    'चुनी गई अवधि में भेजे गए ऑर्डर में कितना माल मँगाया, मिला और लौटाया गया।',
  'Username must be between 3 and 64 characters.': 'यूज़रनेम में 3 से 64 अक्षर होने चाहिए।',
  'Username may contain only letters, numbers, dots, underscores and hyphens.':
    'यूज़रनेम में अंग्रेज़ी अक्षर, अंक, डॉट, अंडरस्कोर या हाइफ़न डालें।',
  'Email address must be 256 characters or fewer.': 'ईमेल 256 अक्षर या उससे छोटा होना चाहिए।',
  'Password must be at least 12 characters.': 'पासवर्ड में कम से कम 12 अक्षर होने चाहिए।',
  'Password must include uppercase, lowercase, a number and a symbol.':
    'पासवर्ड में बड़े और छोटे अंग्रेज़ी अक्षर, एक अंक और एक खास निशान डालें।',
  'OTP must be exactly 4 digits.': 'कोड ठीक चार अंकों का होना चाहिए।',
  'Select a different destination site.': 'माल भेजने के लिए दूसरी जगह चुनें।',
  'Require 0 ≤ safety ≤ reorder ≤ maximum.':
    'न्यूनतम स्टॉक से कम पर दोबारा ऑर्डर की सीमा न रखें। अधिकतम स्टॉक उससे कम नहीं होना चाहिए।',
  'Warehouse access denied.': 'आपको इस वेयरहाउस की अनुमति नहीं है।',
  'Warehouse assignment required.': 'इस खाते के लिए वेयरहाउस चुनना ज़रूरी है।',
  'Insufficient available or reserved stock.': 'इस काम के लिए पर्याप्त स्टॉक नहीं है।',
  'Order exceeds customer credit limit.': 'ऑर्डर की रकम ग्राहक की उधार सीमा से ज़्यादा है।',
  'Record unavailable.': 'रिकॉर्ड नहीं मिला।',
  'Supplier unavailable.': 'सप्लायर नहीं मिला।',
  'Site unavailable.': 'स्टॉक रखने की जगह नहीं मिली।',
  'Product unavailable.': 'प्रोडक्ट नहीं मिला।',
  'Stock or order details changed. Refresh and try again.':
    'स्टॉक या ऑर्डर बदल गया है। फिर से लोड करके कोशिश करें।',
  'Request approved': 'अनुरोध मंज़ूर हो गया',
  'Request rejected': 'अनुरोध नामंज़ूर हो गया',
  'Order submitted for approval': 'ऑर्डर मंज़ूरी के लिए भेज दिया गया',
  'Order approved': 'ऑर्डर मंज़ूर हो गया',
  'Order marked as sent': 'ऑर्डर भेजा हुआ दर्ज हो गया',
  'Parent Location': 'इसके अंदर वाली जगह',
  'Parent warehouse or zone (optional)': 'वेयरहाउस या ज़ोन (वैकल्पिक)',
  'Location to archive': 'बंद करने की जगह',
  'Product to edit': 'बदलने वाला प्रोडक्ट',
  'User account': 'यूज़र का खाता',
  'Purchase order': 'खरीद ऑर्डर',
  'Purchase Order': 'खरीद ऑर्डर',
  'Sales Order': 'बिक्री ऑर्डर',
  'From Location': 'कहाँ से',
  'To Location': 'कहाँ तक',
  'Ordered Qty': 'मँगाई गई मात्रा',
  'Received Qty': 'मिली मात्रा',
  'Unit Price': 'हर यूनिट की कीमत',
  'Lead Time (Days)': 'डिलीवरी में लगने वाले दिन',
  'Credit Limit': 'उधार सीमा',
  'Rule Version': 'नियम का वर्ज़न',
  Product: 'प्रोडक्ट',
  Supplier: 'सप्लायर',
  Customer: 'ग्राहक',
  Location: 'जगह',
  Zone: 'ज़ोन',
  Transfer: 'ट्रांसफ़र',
  Contact: 'संपर्क',
  Reason: 'कारण',
  Actor: 'किसने किया',
  Reference: 'रेफ़रेंस',
  Date: 'तारीख',
  Type: 'प्रकार',
  Delta: 'स्टॉक में बदलाव',
  Held: 'बुक किए स्टॉक में बदलाव',
  Opening: 'शुरुआती स्टॉक',
  Closing: 'अंत का स्टॉक',
  Outbound: 'बाहर गया',
  Turnover: 'स्टॉक टर्नओवर',
  Reorder: 'फिर से मँगाने की सीमा',
  Safety: 'न्यूनतम स्टॉक',
  Maximum: 'अधिकतम स्टॉक',
  Counted: 'गिनी मात्रा',
  'Counted Quantity': 'गिनी गई मात्रा',
  'Days Since Receipt': 'माल मिलने के बाद के दिन',
  'Credit limit': 'उधार सीमा',
  'Contact name': 'संपर्क का नाम',
  'Contact email': 'संपर्क का ईमेल',
  'Lead time days': 'डिलीवरी में लगने वाले दिन',
  'Unit price': 'हर यूनिट की कीमत',
  'Effective from': 'कब से लागू',
  'Effective to': 'कब तक लागू',
  'Record ID': 'रिकॉर्ड ID',
  Create: 'बनाया',
  Update: 'बदला',
  Archive: 'बंद किया',
  Restore: 'फिर से चालू किया',
  opening: 'शुरुआती स्टॉक',
  reserve: 'स्टॉक बुक किया',
  release: 'बुक किया स्टॉक छोड़ा',
  receipt: 'माल मिला',
  dispatch: 'माल भेजा',
  ship: 'ऑर्डर भेजा',
  return: 'माल लौटा',
  'transfer-in': 'ट्रांसफ़र का माल मिला',
  'customer-return': 'ग्राहक से माल वापस आया',
  'count-gain': 'गिनती में स्टॉक बढ़ा',
  'count-loss': 'गिनती में स्टॉक घटा',
  Active: 'चालू',
  Disabled: 'बंद',
  'More pages are unavailable. Refresh and try again.': 'बाकी पेज नहीं मिले। फिर से लोड करके कोशिश करें।',
  'Dismiss notification': 'सूचना बंद करें',
  Notifications: 'सूचनाएँ',
  'Submit a draft purchase order to enter the administrator approval queue.':
    'खरीद ऑर्डर को मंज़ूरी के लिए भेजें।',
  'Approve a submitted purchase order (Admin access required).': 'जमा किया गया खरीद ऑर्डर मंज़ूर करें।',
  'Mark an approved purchase order as sent to the supplier so goods can be received.':
    'दर्ज करें कि मंज़ूर किया गया ऑर्डर सप्लायर को भेज दिया गया है।',
  'See every registered user account, email, assigned role, warehouse scope, and status.':
    'टीम के खाते, ईमेल, काम की अनुमति और वेयरहाउस देखें।',
  'Assign roles (Admin, WarehouseAdmin, Buyer, Seller, User), warehouse scope, or disable an account.':
    'खाते की अनुमति और वेयरहाउस बदलें या खाता बंद करें।',
  'Approve transfer using the record identifiers from the relevant list.':
    'लिस्ट से सही ट्रांसफ़र चुनकर मंज़ूरी दें।',
  'Release the reservation before dispatch. In-transit transfers cannot be cancelled.':
    'माल भेजने से पहले ट्रांसफ़र रद्द करें। रास्ते में पहुँचा माल रद्द नहीं किया जा सकता।',
  'Dispatch transfer using the record identifiers from the relevant list.':
    'लिस्ट से ट्रांसफ़र चुनें और माल भेजा हुआ दर्ज करें।',
  'Receive transfer using the record identifiers from the relevant list.':
    'लिस्ट से ट्रांसफ़र चुनें और मिला हुआ माल दर्ज करें।',
  'Ship order using the record identifiers from the relevant list.':
    'लिस्ट से ऑर्डर चुनें और माल भेजा हुआ दर्ज करें।',
  'Approve count using the record identifiers from the relevant list.':
    'लिस्ट से गिनती चुनें और मंज़ूरी दें।',
  'Verify the account owner before issuing a code. Deliver it privately and leave this page to clear it.':
    'कोड देने से पहले खाताधारक की पहचान जाँचें। कोड निजी तौर पर दें और फिर यह पेज बंद करें।',
  'Cannot reach the server right now. Check your connection or make sure the API is running.':
    'सर्वर से संपर्क नहीं हो पाया। इंटरनेट और सर्वर जाँचें।',
  'The server or database is temporarily unavailable. Please try again in a moment.':
    'सर्वर अभी उपलब्ध नहीं है। थोड़ी देर में फिर कोशिश करें।',
  'The request took too long. Check your internet connection and try again.':
    'काम में ज़्यादा समय लगा। इंटरनेट जाँचें और फिर कोशिश करें।',
  'You appear to be offline. Check your internet connection.': 'इंटरनेट कनेक्शन जाँचें।',
  'Back online. Reconnecting to the server…': 'इंटरनेट वापस आ गया। सर्वर से जुड़ रहे हैं…',
  'Enter a valid record ID.': 'सही रिकॉर्ड ID डालें।',
  Enter: 'दर्ज करें',
  Pending: 'बाकी',
  Rejected: 'नामंज़ूर',
}

export const HI_DYNAMIC_MESSAGES: ReadonlyArray<readonly [RegExp, string]> = [
  [/^(.+) is required\.$/, '{{field}} भरें।'],
  [/^Please choose a valid (.+)\.$/, 'सही {{field}} चुनें।'],
  [/^(.+) must be a valid number\.$/, '{{field}} में सही संख्या डालें।'],
  [/^(.+) must be 0 or greater\.$/, '{{field}} में 0 या उससे बड़ी संख्या डालें।'],
  [/^(.+) must be greater than 0\.$/, '{{field}} में 0 से बड़ी संख्या डालें।'],
]
