import type { Language } from '../types/ledger';

export interface TranslationStrings {
  brandName: string;
  brandSubtitle: string;
  navDashboard: string;
  navPurchases: string;
  navSales: string;
  navExpenses: string;
  navSync: string;
  addNewEntry: string;
  languageLabel: string;
  // Common actions
  save: string;
  update: string;
  cancel: string;
  edit: string;
  delete: string;
  confirm: string;
  close: string;
  searchPlaceholder: string;
  exportCsv: string;
  actions: string;
  notesOptional: string;
  notesPlaceholder: string;
  noResultsTitle: string;
  noResultsDesc: string;
  loadSampleData: string;
  clearFilter: string;
  coconutsUnit: string;
  currencyPrefix: string;
  // Date filters
  filterAll: string;
  filterToday: string;
  filter7Days: string;
  filter30Days: string;
  filterThisMonth: string;
  filterCustom: string;
  fromDate: string;
  toDate: string;
  // Dashboard
  dashboardTitle: string;
  dashboardSubtitle: string;
  kpiTotalSales: string;
  kpiTotalPurchases: string;
  kpiTotalExpenses: string;
  kpiNetProfit: string;
  kpiNetLoss: string;
  kpiStockBalance: string;
  kpiNutsSold: string;
  kpiNutsBought: string;
  kpiTransportSplit: string;
  kpiWorkerSplit: string;
  kpiProfitMargin: string;
  kpiStockDesc: string;
  kpiStockDeficit: string;
  chartCashflowTitle: string;
  chartCashflowDesc: string;
  chartSalesLegend: string;
  chartPurchasesLegend: string;
  chartExpensesLegend: string;
  chartNoData: string;
  unitEconomicsTitle: string;
  avgBuyPrice: string;
  avgSellPrice: string;
  avgSpreadPerNut: string;
  expenseShareTitle: string;
  monthlyProfitTitle: string;
  monthlyProfitDesc: string;
  monthCol: string;
  monthlyProfitCol: string;
  monthlyMarginCol: string;
  monthlyAllYears: string;
  monthlyNoData: string;
  monthlyTotalRow: string;
  recentActivityTitle: string;
  viewAll: string;
  typePurchase: string;
  typeSale: string;
  typeTransport: string;
  typeWorker: string;
  // Purchases (Miladiganim)
  purchasesTitle: string;
  purchasesSubtitle: string;
  addPurchase: string;
  editPurchase: string;
  purchaseDate: string;
  supplierName: string;
  supplierPlaceholder: string;
  quantity: string;
  pricePerCoconut: string;
  totalAmount: string;
  totalAutoHint: string;
  purchasesEmptyTitle: string;
  purchasesEmptyDesc: string;
  logFirstPurchase: string;
  summaryTotalNuts: string;
  summaryAvgPrice: string;
  summaryTotalSpent: string;
  // Sales (Wikinim)
  salesTitle: string;
  salesSubtitle: string;
  addSale: string;
  editSale: string;
  saleFormTitleAdd: string;
  saleFormTitleEdit: string;
  saleDate: string;
  buyerName: string;
  buyerPlaceholder: string;
  totalCoconutsGiven: string;
  soldCoconutsCount: string;
  paymentStatusLabel: string;
  paymentPaid: string;
  paymentUnpaid: string;
  paymentPartial: string;
  paymentFilterAll: string;
  priceTierSectionTitle: string;
  priceTierSectionDesc: string;
  tierPricePerNut: string;
  tierQuantitySold: string;
  tierSubtotal: string;
  addPriceTier: string;
  removePriceTier: string;
  grandTotal: string;
  priceBreakdownCol: string;
  salesEmptyTitle: string;
  salesEmptyDesc: string;
  logFirstSale: string;
  summaryTotalRevenue: string;
  summaryTotalSoldNuts: string;
  summaryUnpaidTotal: string;
  // Expenses (Wiyadam)
  expensesTitle: string;
  expensesSubtitle: string;
  allExpensesTab: string;
  transportTab: string;
  workerTab: string;
  addTransportExpense: string;
  addWorkerExpense: string;
  editExpense: string;
  expenseCategory: string;
  expenseDate: string;
  transportNameLabel: string;
  transportNamePlaceholder: string;
  workerNameLabel: string;
  workerNamePlaceholder: string;
  expenseAmount: string;
  expensesEmptyTitle: string;
  expensesEmptyDesc: string;
  logFirstExpense: string;
  summaryTransportTotal: string;
  summaryWorkerTotal: string;
  summaryAllExpenses: string;
  // Delete Confirmations
  deleteRecordTitle: string;
  deleteRecordDesc: string;
  // Sync & Storage
  syncTitle: string;
  syncSubtitle: string;
  deviceStorageTitle: string;
  deviceStorageDesc: string;
  deviceStatusSaved: string;
  lastUpdatedDevice: string;
  recordsSummary: string;
  exportJsonBackup: string;
  importJsonBackup: string;
  importConfirmTitle: string;
  importConfirmDesc: string;
  driveSyncTitle: string;
  driveSyncDesc: string;
  driveAuthPrompt: string;
  driveSignedInAs: string;
  signOut: string;
  driveFileLabel: string;
  driveNotFound: string;
  driveLastModified: string;
  driveCheckStatus: string;
  syncToDriveBtn: string;
  restoreFromDriveBtn: string;
  deleteDriveFileBtn: string;
  driveSyncConfirmTitle: string;
  driveSyncConfirmDesc: string;
  driveRestoreConfirmTitle: string;
  driveRestoreConfirmDesc: string;
  driveDeleteConfirmTitle: string;
  driveDeleteConfirmDesc: string;
  syncStatusInSync: string;
  syncStatusDeviceNewer: string;
  syncStatusDriveNewer: string;
  syncStatusNoRemote: string;
  // Toasts & Validation
  toastSavedLocal: string;
  toastDeletedLocal: string;
  toastSyncedToDrive: string;
  toastRestoredFromDrive: string;
  toastDriveDeleted: string;
  toastImportedJson: string;
  toastSampleLoaded: string;
  toastErrorGeneric: string;
  validationRequired: string;
  validationPositiveNumber: string;
  validationAtLeastOneTier: string;
}

export const translations: Record<Language, TranslationStrings> = {
  si: {
    brandName: 'පොල් ව්‍යාපාර ගිණුම්',
    brandSubtitle: 'පොල් මිලදී ගැනීම්, විකිණීම් සහ වියදම් පාලනය',
    navDashboard: 'මුල් පුවරුව',
    navPurchases: 'මිලදී ගැනීම්',
    navSales: 'විකිණීම්',
    navExpenses: 'වියදම්',
    navSync: 'Sync සහ උපස්ථ',
    addNewEntry: 'නව සටහනක්',
    languageLabel: 'භාෂාව',
    save: 'සුරකින්න',
    update: 'යාවත්කාලීන කරන්න',
    cancel: 'අවලංගු කරන්න',
    edit: 'සංස්කරණය',
    delete: 'මකන්න',
    confirm: 'තහවුරු කරන්න',
    close: 'වසන්න',
    searchPlaceholder: 'නම හෝ විස්තරය අනුව සොයන්න...',
    exportCsv: 'CSV බාගන්න',
    actions: 'ක්‍රියා',
    notesOptional: 'සටහන් (අත්‍යවශ්‍ය නොවේ)',
    notesPlaceholder: 'අමතර විස්තර ඇත්නම් ලියන්න...',
    noResultsTitle: 'ගැලපෙන දත්ත හමු නොවීය',
    noResultsDesc: 'වෙනත් දින පරාසයක් හෝ සෙවුම් පදයක් උත්සාහ කරන්න.',
    loadSampleData: 'නියැදි දත්ත එක් කරන්න',
    clearFilter: 'පෙරහන් ඉවත් කරන්න',
    coconutsUnit: 'ගෙඩි',
    currencyPrefix: 'රු.',
    filterAll: 'සියලුම දින',
    filterToday: 'අද',
    filter7Days: 'දින 7',
    filter30Days: 'දින 30',
    filterThisMonth: 'මෙම මාසය',
    filterCustom: 'දින තෝරන්න',
    fromDate: 'සිට',
    toDate: 'දක්වා',
    dashboardTitle: 'ව්‍යාපාරික මුල් පුවරුව',
    dashboardSubtitle: 'මිලදී ගැනීම්, විකිණීම්, වියදම් සහ ශුද්ධ ලාභයේ සම්පූර්ණ සාරාංශය',
    kpiTotalSales: 'මුළු විකිණුම් ආදායම',
    kpiTotalPurchases: 'මුළු මිලදී ගැනීම්',
    kpiTotalExpenses: 'මුළු වියදම්',
    kpiNetProfit: 'ශුද්ධ ලාභය',
    kpiNetLoss: 'ශුද්ධ අලාභය',
    kpiStockBalance: 'ඉතිරි පොල් තොගය',
    kpiNutsSold: 'විකුණූ පොල්',
    kpiNutsBought: 'ගත් පොල්',
    kpiTransportSplit: 'ප්‍රවාහන',
    kpiWorkerSplit: 'සේවක',
    kpiProfitMargin: 'ලාභ ප්‍රතිශතය',
    kpiStockDesc: 'ගබඩාවේ ඇති ඇස්තමේන්තුගත තොගය',
    kpiStockDeficit: 'මිලදී ගැනීම්වලට වඩා විකිණීම් වැඩිය',
    chartCashflowTitle: 'දෛනික මුදල් ප්‍රවාහය',
    chartCashflowDesc: 'මෑත කාලීන දින අනුව විකිණීම්, මිලදී ගැනීම් සහ වියදම් සංසන්දනය',
    chartSalesLegend: 'විකිණීම්',
    chartPurchasesLegend: 'මිලදී ගැනීම්',
    chartExpensesLegend: 'වියදම්',
    chartNoData: 'ප්‍රස්තාරය පෙන්වීමට ගනුදෙනු ඇතුළත් කරන්න.',
    unitEconomicsTitle: 'පොල් ගෙඩියක සාමාන්‍ය මිල',
    avgBuyPrice: 'සාමාන්‍ය ගැනුම් මිල',
    avgSellPrice: 'සාමාන්‍ය විකුණුම් මිල',
    avgSpreadPerNut: 'ගෙඩියක දළ වෙනස',
    expenseShareTitle: 'වියදම් බෙදී යාම',
    monthlyProfitTitle: 'මාසික ලාභය (Monthly Profit)',
    monthlyProfitDesc: 'එක් එක් මාසය අනුව විකිණුම්, මිලදී ගැනීම්, වියදම් සහ ශුද්ධ ලාභය',
    monthCol: 'මාසය',
    monthlyProfitCol: 'මාසික ලාභය',
    monthlyMarginCol: 'ලාභ %',
    monthlyAllYears: 'සියලුම වසර',
    monthlyNoData: 'මාසික ලාභය පෙන්වීමට ගනුදෙනු ඇතුළත් කරන්න.',
    monthlyTotalRow: 'මුළු එකතුව',
    recentActivityTitle: 'මෑත කාලීන ගනුදෙනු',
    viewAll: 'සියල්ල බලන්න',
    typePurchase: 'මිලදී ගැනීම',
    typeSale: 'විකිණීම',
    typeTransport: 'ප්‍රවාහන වියදම',
    typeWorker: 'සේවක වියදම',
    purchasesTitle: 'මිලදී ගැනීම් (Miladiganim)',
    purchasesSubtitle: 'වතු සහ සැපයුම්කරුවන්ගෙන් පොල් මිලදී ගැනීම් සටහන් කරන්න',
    addPurchase: 'මිලදී ගැනීමක් එක් කරන්න',
    editPurchase: 'මිලදී ගැනීම සංස්කරණය',
    purchaseDate: 'දිනය',
    supplierName: 'නම (සැපයුම්කරු / වත්ත)',
    supplierPlaceholder: 'උදා: කුලියාපිටිය වත්ත / සමන්',
    quantity: 'ප්‍රමාණය (පොල් ගෙඩි)',
    pricePerCoconut: 'පොල් ගෙඩියක මිල (රු.)',
    totalAmount: 'එකතුව (රු.)',
    totalAutoHint: 'ප්‍රමාණය × මිල අනුව ස්වයංක්‍රීයව ගණනය වේ',
    purchasesEmptyTitle: 'තවම මිලදී ගැනීම් සටහන් කර නැත',
    purchasesEmptyDesc: 'ඔබේ පළමු පොල් මිලදී ගැනීමේ සටහන ඇතුළත් කර ගිණුම් තබා ගැනීම ආරම්භ කරන්න.',
    logFirstPurchase: 'පළමු මිලදී ගැනීම එක් කරන්න',
    summaryTotalNuts: 'මුළු පොල් ගෙඩි',
    summaryAvgPrice: 'සාමාන්‍ය ගෙඩියක මිල',
    summaryTotalSpent: 'මුළු මිලදී ගැනීම් එකතුව',
    salesTitle: 'විකිණීම් (Wikinim)',
    salesSubtitle: 'ලබාදුන් පොල්, විකිණූ පොල්, මිල ගණන් සහ මුදල් ලැබීම් සටහන් කරන්න',
    addSale: 'විකිණීම සුරකින්න',
    editSale: 'විකිණීම සංස්කරණය',
    saleFormTitleAdd: 'නව විකිණීමක් ඇතුළත් කරන්න',
    saleFormTitleEdit: 'විකිණීම් සටහන සංස්කරණය කරන්න',
    saleDate: 'දිනය',
    buyerName: 'නම (ගැනුම්කරු / වෙළඳසැල)',
    buyerPlaceholder: 'උදා: කොළඹ තොග වෙළඳසැල / නිමල්',
    totalCoconutsGiven: 'ලබාදුන් මුළු පොල් ගණන',
    soldCoconutsCount: 'විකිණූ පොල් ගණන',
    paymentStatusLabel: 'මුදල් තත්ත්වය (දුන්නාද / නැද්ද)',
    paymentPaid: 'මුදල් දුන්නා',
    paymentUnpaid: 'මුදල් දුන්නේ නැත',
    paymentPartial: 'කොටසක් දුන්නා',
    paymentFilterAll: 'සියල්ල',
    priceTierSectionTitle: 'විකිණූ පොල් ගණන සහ පොල් ගෙඩියක් සඳහා මිල',
    priceTierSectionDesc: 'විවිධ මිල ගණන්වලට විකුණුවේ නම් අමතර පේළි එක් කරන්න.',
    tierPricePerNut: 'පොල් ගෙඩියක මිල (රු.)',
    tierQuantitySold: 'විකිණූ පොල් ගණන',
    tierSubtotal: 'එකතුව',
    addPriceTier: 'වෙනත් මිලක් එක් කරන්න',
    removePriceTier: 'ඉවත් කරන්න',
    grandTotal: 'මුළු එකතුව (රු.)',
    priceBreakdownCol: 'විකිණූ ගණන සහ මිල',
    salesEmptyTitle: 'තවම විකිණීම් සටහන් කර නැත',
    salesEmptyDesc: 'ඉහත පෝරමය භාවිතා කර ඔබේ පළමු පොල් විකිණීම ඇතුළත් කරන්න.',
    logFirstSale: 'පළමු විකිණීම එක් කරන්න',
    summaryTotalRevenue: 'මුළු විකිණුම් එකතුව',
    summaryTotalSoldNuts: 'මුළු විකිණූ පොල් ගණන',
    summaryUnpaidTotal: 'ලැබීමට ඇති මුදල',
    expensesTitle: 'වියදම් (Wiyadam)',
    expensesSubtitle: 'ප්‍රවාහන සහ සේවක වියදම් වෙන වෙනම කළමනාකරණය කරන්න',
    allExpensesTab: 'සියලුම වියදම්',
    transportTab: 'ප්‍රවාහන සඳහා',
    workerTab: 'සේවක වියදම්',
    addTransportExpense: 'ප්‍රවාහන වියදමක් එක් කරන්න',
    addWorkerExpense: 'සේවක වියදමක් එක් කරන්න',
    editExpense: 'වියදම සංස්කරණය',
    expenseCategory: 'වියදම් වර්ගය',
    expenseDate: 'දිනය',
    transportNameLabel: 'නම (වාහනය / රියදුරු / ගමන)',
    transportNamePlaceholder: 'උදා: ලොරි කුලිය - කුරුණෑගල',
    workerNameLabel: 'නම (සේවකයා / කාර්යය)',
    workerNamePlaceholder: 'උදා: කමල් - පොල් පැටවීම',
    expenseAmount: 'වියදම (රු.)',
    expensesEmptyTitle: 'තවම වියදම් සටහන් කර නැත',
    expensesEmptyDesc: 'ප්‍රවාහන හෝ සේවක වියදම් සටහන් කර නිවැරදි ශුද්ධ ලාභය බලාගන්න.',
    logFirstExpense: 'පළමු වියදම එක් කරන්න',
    summaryTransportTotal: 'මුළු ප්‍රවාහන වියදම',
    summaryWorkerTotal: 'මුළු සේවක වියදම',
    summaryAllExpenses: 'මුළු වියදම් එකතුව',
    deleteRecordTitle: 'සටහන මැකීම තහවුරු කරන්න',
    deleteRecordDesc: 'ඔබට මෙම සටහන මැකීමට අවශ්‍ය බව විශ්වාසද? මෙය ආපසු හැරවිය නොහැක.',
    syncTitle: 'උපාංගය සහ Google Drive Sync',
    syncSubtitle: 'ඔබේ දත්ත මෙම උපාංගයේ සුරැකෙන අතර ඕනෑම වේලාවක Google Drive වෙත sync කළ හැක',
    deviceStorageTitle: 'මෙම උපාංගයේ ගබඩාව (Local Device)',
    deviceStorageDesc: 'ඔබ ඇතුළත් කරන සියලුම සටහන් අන්තර්ජාලය නොමැතිව වුවද මෙම උපාංගයේ ස්වයංක්‍රීයව සුරැකේ.',
    deviceStatusSaved: 'උපාංගයේ සුරැකී ඇත',
    lastUpdatedDevice: 'අවසන් වෙනස්කම',
    recordsSummary: 'දත්ත ප්‍රමාණය',
    exportJsonBackup: 'උපාංගයට Backup (.json) බාගන්න',
    importJsonBackup: 'Backup (.json) ඇතුළත් කරන්න',
    importConfirmTitle: 'Backup ගොනුවෙන් දත්ත ප්‍රතිස්ථාපනය කරන්නද?',
    importConfirmDesc: 'තෝරාගත් JSON ගොනුවේ ඇති දත්ත මගින් දැනට මෙම උපාංගයේ ඇති දත්ත ප්‍රතිස්ථාපනය වනු ඇත.',
    driveSyncTitle: 'Google Drive Sync',
    driveSyncDesc: 'වෙනත් දුරකථනයකින් හෝ පරිගණකයකින් පිවිසීමට ඔබේ ගිණුම් ගොනුව Google Drive හි සුරකින්න.',
    driveAuthPrompt: 'Google Drive වෙත දත්ත sync කිරීමට හෝ නැවත ලබා ගැනීමට ඔබේ Google ගිණුමෙන් පිවිසෙන්න.',
    driveSignedInAs: 'පිවිසී ඇති ගිණුම',
    signOut: 'ඉවත් වන්න',
    driveFileLabel: 'Google Drive ගොනුව',
    driveNotFound: 'Google Drive හි තවම sync ගොනුවක් සාදා නැත',
    driveLastModified: 'Drive හි අවසන් යාවත්කාලීනය',
    driveCheckStatus: 'Drive පරීක්ෂා කරන්න',
    syncToDriveBtn: 'Google Drive වෙත Save / Sync කරන්න',
    restoreFromDriveBtn: 'Google Drive වෙතින් දත්ත ලබාගන්න',
    deleteDriveFileBtn: 'Drive ගොනුව මකන්න',
    driveSyncConfirmTitle: 'Google Drive වෙත දත්ත යාවත්කාලීන කරන්නද?',
    driveSyncConfirmDesc: 'මෙමගින් Google Drive හි ඇති pol-business-ledger.json ගොනුව මෙම උපාංගයේ ඇති නවතම දත්තවලින් යාවත්කාලීන වේ.',
    driveRestoreConfirmTitle: 'Google Drive වෙතින් දත්ත ලබා ගන්නද?',
    driveRestoreConfirmDesc: 'මෙමගින් දැනට මෙම උපාංගයේ ඇති දත්ත වෙනුවට Google Drive ගොනුවේ ඇති දත්ත පූරණය වේ.',
    driveDeleteConfirmTitle: 'Google Drive ගොනුව මකන්නද?',
    driveDeleteConfirmDesc: 'මෙමගින් Google Drive හි ඇති pol-business-ledger.json ගොනුව ඉවත් වේ. මෙම උපාංගයේ ඇති දත්තවලට බලපෑමක් නැත.',
    syncStatusInSync: 'උපාංගය සහ Google Drive සමානයි',
    syncStatusDeviceNewer: 'මෙම උපාංගයේ නව වෙනස්කම් ඇත (Drive වෙත Sync කරන්න)',
    syncStatusDriveNewer: 'Google Drive හි නවතම දත්ත ඇත',
    syncStatusNoRemote: 'තවම Google Drive වෙත උඩුගත කර නැත',
    toastSavedLocal: 'සටහන උපාංගයේ සුරකින ලදී',
    toastDeletedLocal: 'සටහන මකා දමන ලදී',
    toastSyncedToDrive: 'දත්ත සාර්ථකව Google Drive වෙත sync කරන ලදී',
    toastRestoredFromDrive: 'Google Drive වෙතින් දත්ත සාර්ථකව ලබා ගන්නා ලදී',
    toastDriveDeleted: 'Google Drive ගොනුව මකා දමන ලදී',
    toastImportedJson: 'Backup ගොනුවෙන් දත්ත පූරණය කරන ලදී',
    toastSampleLoaded: 'නියැදි දත්ත ඇතුළත් කරන ලදී',
    toastErrorGeneric: 'දෝෂයක් ඇතිවිය. කරුණාකර නැවත උත්සාහ කරන්න.',
    validationRequired: 'කරුණාකර අවශ්‍ය සියලුම තොරතුරු ඇතුළත් කරන්න.',
    validationPositiveNumber: 'කරුණාකර 0 ට වඩා වැඩි නිවැරදි අගයක් ඇතුළත් කරන්න.',
    validationAtLeastOneTier: 'අවම වශයෙන් එක් මිල සහ ප්‍රමාණ පේළියක්වත් ඇතුළත් කරන්න.',
  },
  en: {
    brandName: 'PolVyapara Ledger',
    brandSubtitle: 'Coconut Purchases, Sales & Expense Tracker',
    navDashboard: 'Dashboard',
    navPurchases: 'Purchases',
    navSales: 'Sales',
    navExpenses: 'Expenses',
    navSync: 'Device & Drive Sync',
    addNewEntry: 'New Entry',
    languageLabel: 'Language',
    save: 'Save',
    update: 'Update',
    cancel: 'Cancel',
    edit: 'Edit',
    delete: 'Delete',
    confirm: 'Confirm',
    close: 'Close',
    searchPlaceholder: 'Search by name or notes...',
    exportCsv: 'Export CSV',
    actions: 'Actions',
    notesOptional: 'Notes (Optional)',
    notesPlaceholder: 'Add any extra remarks...',
    noResultsTitle: 'No matching records found',
    noResultsDesc: 'Try adjusting your search query or date range filter.',
    loadSampleData: 'Load Sample Data',
    clearFilter: 'Clear Filters',
    coconutsUnit: 'nuts',
    currencyPrefix: 'Rs.',
    filterAll: 'All Time',
    filterToday: 'Today',
    filter7Days: 'Last 7 Days',
    filter30Days: 'Last 30 Days',
    filterThisMonth: 'This Month',
    filterCustom: 'Custom Range',
    fromDate: 'From',
    toDate: 'To',
    dashboardTitle: 'Business Overview',
    dashboardSubtitle: 'Consolidated summary of coconut purchases, sales, expenses, and net profit',
    kpiTotalSales: 'Total Sales Revenue',
    kpiTotalPurchases: 'Total Purchases',
    kpiTotalExpenses: 'Total Expenses',
    kpiNetProfit: 'Net Profit',
    kpiNetLoss: 'Net Loss',
    kpiStockBalance: 'Coconut Stock Balance',
    kpiNutsSold: 'Coconuts sold',
    kpiNutsBought: 'Coconuts bought',
    kpiTransportSplit: 'Transport',
    kpiWorkerSplit: 'Workers',
    kpiProfitMargin: 'Profit margin',
    kpiStockDesc: 'Estimated inventory on hand',
    kpiStockDeficit: 'Sold exceeds recorded purchases',
    chartCashflowTitle: 'Daily Cashflow Comparison',
    chartCashflowDesc: 'Sales revenue, purchase cost, and operating expenses across active dates',
    chartSalesLegend: 'Sales',
    chartPurchasesLegend: 'Purchases',
    chartExpensesLegend: 'Expenses',
    chartNoData: 'Record transactions to view your cashflow chart.',
    unitEconomicsTitle: 'Unit Price Benchmarks',
    avgBuyPrice: 'Avg. Purchase Price',
    avgSellPrice: 'Avg. Selling Price',
    avgSpreadPerNut: 'Gross Spread / Nut',
    expenseShareTitle: 'Expense Breakdown',
    monthlyProfitTitle: 'Monthly Profit',
    monthlyProfitDesc: 'Month-by-month sales, purchases, expenses, and net profit breakdown',
    monthCol: 'Month',
    monthlyProfitCol: 'Monthly Profit',
    monthlyMarginCol: 'Margin %',
    monthlyAllYears: 'All Years',
    monthlyNoData: 'Record transactions to view your monthly profit summary.',
    monthlyTotalRow: 'Total',
    recentActivityTitle: 'Recent Ledger Activity',
    viewAll: 'View all',
    typePurchase: 'Purchase',
    typeSale: 'Sale',
    typeTransport: 'Transport Expense',
    typeWorker: 'Worker Expense',
    purchasesTitle: 'Purchases (Miladiganim)',
    purchasesSubtitle: 'Record coconut batches bought from estates and suppliers',
    addPurchase: 'Add Purchase',
    editPurchase: 'Edit Purchase',
    purchaseDate: 'Date',
    supplierName: 'Name (Supplier / Estate)',
    supplierPlaceholder: 'e.g. Kuliyapitiya Estate / Saman',
    quantity: 'Quantity (Coconuts)',
    pricePerCoconut: 'Price per Coconut (LKR)',
    totalAmount: 'Total (LKR)',
    totalAutoHint: 'Auto-calculated from quantity × price per coconut',
    purchasesEmptyTitle: 'No purchases recorded yet',
    purchasesEmptyDesc: 'Log your first coconut purchase batch to track inventory and supplier costs.',
    logFirstPurchase: 'Log First Purchase',
    summaryTotalNuts: 'Total Coconuts',
    summaryAvgPrice: 'Average Price / Nut',
    summaryTotalSpent: 'Total Purchase Cost',
    salesTitle: 'Sales (Wikinim)',
    salesSubtitle: 'Record coconuts given, coconuts sold, unit price, and payment status',
    addSale: 'Save Sale',
    editSale: 'Edit Sale',
    saleFormTitleAdd: 'Add New Sale Entry',
    saleFormTitleEdit: 'Edit Sale Entry',
    saleDate: 'Date',
    buyerName: 'Name (Buyer / Wholesale Shop)',
    buyerPlaceholder: 'e.g. Colombo Wholesale / Nimal',
    totalCoconutsGiven: 'Total Coconuts Given',
    soldCoconutsCount: 'Sold Coconuts Count',
    paymentStatusLabel: 'Payment Status (Paid / Unpaid)',
    paymentPaid: 'Paid',
    paymentUnpaid: 'Unpaid',
    paymentPartial: 'Partial',
    paymentFilterAll: 'All',
    priceTierSectionTitle: 'Coconuts Sold & Price per Coconut',
    priceTierSectionDesc: 'Add extra rows if coconuts in this batch were sold at multiple prices.',
    tierPricePerNut: 'Price per Coconut (LKR)',
    tierQuantitySold: 'Coconuts Sold',
    tierSubtotal: 'Subtotal',
    addPriceTier: 'Add Another Price Tier',
    removePriceTier: 'Remove',
    grandTotal: 'Grand Total (LKR)',
    priceBreakdownCol: 'Sold Qty & Price',
    salesEmptyTitle: 'No sales recorded yet',
    salesEmptyDesc: 'Use the form above to record your first coconut sale.',
    logFirstSale: 'Log First Sale',
    summaryTotalRevenue: 'Total Sales Revenue',
    summaryTotalSoldNuts: 'Total Coconuts Sold',
    summaryUnpaidTotal: 'Unpaid Receivable',
    expensesTitle: 'Expenses (Wiyadam)',
    expensesSubtitle: 'Separate tracking for transport and worker labor expenses',
    allExpensesTab: 'All Expenses',
    transportTab: 'Transport',
    workerTab: 'Workers',
    addTransportExpense: 'Add Transport Expense',
    addWorkerExpense: 'Add Worker Expense',
    editExpense: 'Edit Expense',
    expenseCategory: 'Expense Category',
    expenseDate: 'Date',
    transportNameLabel: 'Name (Vehicle / Driver / Route)',
    transportNamePlaceholder: 'e.g. Lorry Hire - Kurunegala',
    workerNameLabel: 'Name (Worker / Task)',
    workerNamePlaceholder: 'e.g. Kamal - Loading & Husk',
    expenseAmount: 'Expense Amount (LKR)',
    expensesEmptyTitle: 'No expenses recorded yet',
    expensesEmptyDesc: 'Track transport hire and worker wages to calculate accurate net profit.',
    logFirstExpense: 'Log First Expense',
    summaryTransportTotal: 'Total Transport',
    summaryWorkerTotal: 'Total Worker Wages',
    summaryAllExpenses: 'Total Expenses',
    deleteRecordTitle: 'Confirm Record Deletion',
    deleteRecordDesc: 'Are you sure you want to delete this record? This action cannot be undone.',
    syncTitle: 'Device Storage & Google Drive Sync',
    syncSubtitle: 'Your ledger saves instantly on this device and syncs securely with your Google Drive',
    deviceStorageTitle: 'Local Device Storage',
    deviceStorageDesc: 'All entries are saved immediately on this device so you can work even offline.',
    deviceStatusSaved: 'Saved on this device',
    lastUpdatedDevice: 'Last modified',
    recordsSummary: 'Stored records',
    exportJsonBackup: 'Download Device Backup (.json)',
    importJsonBackup: 'Restore from Backup (.json)',
    importConfirmTitle: 'Restore from local backup file?',
    importConfirmDesc: 'This will replace the current data on this device with the contents of the selected JSON backup file.',
    driveSyncTitle: 'Google Drive Sync',
    driveSyncDesc: 'Sync your coconut ledger file to Google Drive to back up or continue on another device.',
    driveAuthPrompt: 'Sign in with Google to sync your ledger file with Google Drive across devices.',
    driveSignedInAs: 'Signed in as',
    signOut: 'Sign out',
    driveFileLabel: 'Google Drive File',
    driveNotFound: 'No sync file found in Google Drive yet',
    driveLastModified: 'Last modified in Drive',
    driveCheckStatus: 'Refresh Drive Status',
    syncToDriveBtn: 'Sync / Save to Google Drive',
    restoreFromDriveBtn: 'Restore from Google Drive',
    deleteDriveFileBtn: 'Delete Drive File',
    driveSyncConfirmTitle: 'Update file in Google Drive?',
    driveSyncConfirmDesc: 'This will upload your current device ledger and update pol-business-ledger.json in your Google Drive.',
    driveRestoreConfirmTitle: 'Restore ledger from Google Drive?',
    driveRestoreConfirmDesc: 'This will replace the current records on this device with the data stored in Google Drive.',
    driveDeleteConfirmTitle: 'Delete sync file from Google Drive?',
    driveDeleteConfirmDesc: 'This will move pol-business-ledger.json to trash in your Google Drive. Your local device data will remain untouched.',
    syncStatusInSync: 'Device and Google Drive are in sync',
    syncStatusDeviceNewer: 'Device has newer changes — ready to sync to Drive',
    syncStatusDriveNewer: 'Google Drive has a newer backup available',
    syncStatusNoRemote: 'Not yet uploaded to Google Drive',
    toastSavedLocal: 'Entry saved to this device',
    toastDeletedLocal: 'Entry deleted',
    toastSyncedToDrive: 'Ledger successfully synced to Google Drive',
    toastRestoredFromDrive: 'Ledger restored from Google Drive',
    toastDriveDeleted: 'Google Drive sync file removed',
    toastImportedJson: 'Backup file imported successfully',
    toastSampleLoaded: 'Sample coconut business entries loaded',
    toastErrorGeneric: 'Something went wrong. Please try again.',
    validationRequired: 'Please fill in all required fields.',
    validationPositiveNumber: 'Please enter a valid number greater than 0.',
    validationAtLeastOneTier: 'Please enter at least one valid price tier with quantity > 0.',
  },
};

export function formatCurrency(amount: number, lang: Language): string {
  const prefix = lang === 'si' ? 'රු. ' : 'Rs. ';
  return (
    prefix +
    new Intl.NumberFormat('en-LK', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount)
  );
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-LK').format(value);
}
