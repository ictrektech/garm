/** 繁體中文（台灣用語）。鍵集合與 en-US.ts 保持一致（由 locales.test.ts 校驗）。 */
const zhTW: Record<string, string> = {
	// 應用程式外殼
	'app.loading': '載入中...',
	'app.pageTitle': 'GARM - GitHub Actions 執行器管理程式',
	'app.redirectingInit': '正在跳轉至初始化...',
	'app.redirectingLogin': '正在跳轉至登入...',
	'app.language': '語言',
	'app.languageAuto': '跟隨 VOS',

	// 導覽
	'nav.dashboard': '儀表板',
	'nav.repositories': '儲存庫',
	'nav.organizations': '組織',
	'nav.enterprises': '企業',
	'nav.pools': '資源池',
	'nav.scalesets': '規模集',
	'nav.runners': '執行器',
	'nav.credentials': '憑證',
	'nav.endpoints': '端點',
	'nav.providers': '提供者',
	'nav.templates': '執行器安裝範本',
	'nav.objects': '物件儲存',
	'nav.logout': '登出',
	'nav.openMenu': '開啟主選單',
	'nav.closeMenu': '關閉選單',

	// WebSocket 狀態
	'status.live': '即時更新',
	'status.connecting': '正在連線',
	'status.unavailable': '更新無法使用',
	'status.manual': '手動重新整理',
	'status.liveShort': '已啟用即時更新',
	'status.connectingShort': '正在連線至即時更新',
	'status.unavailableShort': '即時更新無法使用',
	'status.manualShort': '手動重新整理模式',

	// 主題切換
	'theme.system': '主題：跟隨系統 — 點擊切換為淺色',
	'theme.light': '主題：淺色 — 點擊切換為深色',
	'theme.dark': '主題：深色 — 點擊切換為跟隨系統',

	// 登入
	'login.heading': '登入 GARM',
	'login.pageTitle': '登入 - GARM',
	'login.subtitle': 'GitHub Actions 執行器管理程式',
	'login.username': '使用者名稱',
	'login.password': '密碼',
	'login.submit': '登入',
	'login.submitting': '正在登入...',
	'login.missingFields': '請輸入使用者名稱與密碼',

	// 首次執行初始化
	'init.pageTitle': '初始化 GARM - 首次執行設定',
	'init.heading': '歡迎使用 GARM',
	'init.subtitle': '完成首次執行設定即可開始使用',
	'init.infoTitle': '首次執行初始化',
	'init.infoBody':
		'GARM 需要先完成初始化才能使用。此過程將建立管理員使用者，並為本安裝產生唯一的控制器 ID。',
	'init.username': '使用者名稱',
	'init.usernamePlaceholder': '輸入管理員使用者名稱',
	'init.usernameRequired': '使用者名稱為必填欄位',
	'init.email': '電子郵件地址',
	'init.emailPlaceholder': 'admin@example.com',
	'init.emailInvalid': '請輸入有效的電子郵件地址',
	'init.fullName': '姓名',
	'init.fullNamePlaceholder': '輸入姓名',
	'init.fullNameRequired': '姓名為必填欄位',
	'init.password': '密碼',
	'init.passwordPlaceholder': '設定高強度密碼',
	'init.passwordTooShort': '密碼長度至少 8 個字元',
	'init.confirmPassword': '確認密碼',
	'init.confirmPasswordPlaceholder': '再次輸入密碼',
	'init.passwordMismatch': '兩次輸入的密碼不一致',
	'init.advanced': '進階設定（選填）',
	'init.metadataUrl': '中繼資料 URL',
	'init.metadataHelp': '執行器取得中繼資料與安裝資訊的位址。',
	'init.callbackUrl': '回呼 URL',
	'init.callbackHelp': '執行器回報狀態與生命週期事件的位址。',
	'init.webhookUrl': 'Webhook URL',
	'init.webhookHelp': 'GitHub/Gitea 傳送工作通知 Webhook 事件的位址。',
	'init.agentUrl': '代理 URL',
	'init.agentHelp': 'GARM 代理連線的位址，必須允許 WebSocket 連線。',
	'init.incomplete': '請填寫所有必填欄位',
	'init.needUsername': '輸入使用者名稱',
	'init.needEmail': '輸入有效的電子郵件地址',
	'init.needFullName': '輸入姓名',
	'init.needPassword': '輸入至少 8 個字元的密碼',
	'init.needConfirm': '確認密碼',
	'init.submit': '初始化 GARM',
	'init.submitting': '正在初始化...',
	'init.footnote':
		'此操作將建立管理員使用者、產生唯一的控制器 ID，並設定本 GARM 安裝所需的 URL。',
	'init.footnoteWarning': '請務必記住這些憑證，遺失後無法復原。',
	'init.toastTitle': 'GARM 已初始化',
	'init.toastBody': 'GARM 初始化成功，歡迎使用！'
};

export default zhTW;
