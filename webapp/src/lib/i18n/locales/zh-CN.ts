/** 简体中文。键集合与 en-US.ts 保持一致（由 locales.test.ts 校验）。 */
const zhCN: Record<string, string> = {
	// 应用外壳
	'app.loading': '加载中...',
	'app.pageTitle': 'GARM - GitHub Actions 运行器管理器',
	'app.redirectingInit': '正在跳转到初始化...',
	'app.redirectingLogin': '正在跳转到登录...',
	'app.language': '语言',
	'app.languageAuto': '跟随 VOS',

	// 导航
	'nav.dashboard': '仪表盘',
	'nav.repositories': '仓库',
	'nav.organizations': '组织',
	'nav.enterprises': '企业',
	'nav.pools': '资源池',
	'nav.scalesets': '规模集',
	'nav.runners': '运行器',
	'nav.credentials': '凭据',
	'nav.endpoints': '端点',
	'nav.providers': '提供商',
	'nav.templates': '运行器安装模板',
	'nav.objects': '对象存储',
	'nav.logout': '退出登录',
	'nav.openMenu': '打开主菜单',
	'nav.closeMenu': '关闭菜单',

	// WebSocket 状态
	'status.live': '实时更新',
	'status.connecting': '正在连接',
	'status.unavailable': '更新不可用',
	'status.manual': '手动刷新',
	'status.liveShort': '已启用实时更新',
	'status.connectingShort': '正在连接实时更新',
	'status.unavailableShort': '实时更新不可用',
	'status.manualShort': '手动刷新模式',

	// 主题切换
	'theme.system': '主题：跟随系统 — 点击切换到浅色',
	'theme.light': '主题：浅色 — 点击切换到深色',
	'theme.dark': '主题：深色 — 点击切换到跟随系统',

	// 登录
	'login.heading': '登录 GARM',
	'login.pageTitle': '登录 - GARM',
	'login.subtitle': 'GitHub Actions 运行器管理器',
	'login.username': '用户名',
	'login.password': '密码',
	'login.submit': '登录',
	'login.submitting': '正在登录...',
	'login.missingFields': '请输入用户名和密码',

	// 首次运行初始化
	'init.pageTitle': '初始化 GARM - 首次运行设置',
	'init.heading': '欢迎使用 GARM',
	'init.subtitle': '完成首次运行设置即可开始使用',
	'init.infoTitle': '首次运行初始化',
	'init.infoBody':
		'GARM 需要先完成初始化才能使用。此过程将创建管理员用户，并为本安装生成唯一的控制器 ID。',
	'init.username': '用户名',
	'init.usernamePlaceholder': '输入管理员用户名',
	'init.usernameRequired': '用户名为必填项',
	'init.email': '邮箱地址',
	'init.emailPlaceholder': 'admin@example.com',
	'init.emailInvalid': '请输入有效的邮箱地址',
	'init.fullName': '姓名',
	'init.fullNamePlaceholder': '输入姓名',
	'init.fullNameRequired': '姓名为必填项',
	'init.password': '密码',
	'init.passwordPlaceholder': '设置一个高强度密码',
	'init.passwordTooShort': '密码长度至少 8 个字符',
	'init.confirmPassword': '确认密码',
	'init.confirmPasswordPlaceholder': '再次输入密码',
	'init.passwordMismatch': '两次输入的密码不一致',
	'init.advanced': '高级配置（可选）',
	'init.metadataUrl': '元数据 URL',
	'init.metadataHelp': '运行器获取元数据和安装信息的地址。',
	'init.callbackUrl': '回调 URL',
	'init.callbackHelp': '运行器上报状态和生命周期事件的地址。',
	'init.webhookUrl': 'Webhook URL',
	'init.webhookHelp': 'GitHub/Gitea 发送任务通知 Webhook 事件的地址。',
	'init.agentUrl': '代理 URL',
	'init.agentHelp': 'GARM 代理连接的地址，必须允许 WebSocket 连接。',
	'init.incomplete': '请填写所有必填项',
	'init.needUsername': '输入用户名',
	'init.needEmail': '输入有效的邮箱地址',
	'init.needFullName': '输入姓名',
	'init.needPassword': '输入至少 8 个字符的密码',
	'init.needConfirm': '确认密码',
	'init.submit': '初始化 GARM',
	'init.submitting': '正在初始化...',
	'init.footnote':
		'此操作将创建管理员用户、生成唯一的控制器 ID，并配置本 GARM 安装所需的 URL。',
	'init.footnoteWarning': '请务必记住这些凭据，丢失后无法找回。',
	'init.toastTitle': 'GARM 已初始化',
	'init.toastBody': 'GARM 初始化成功，欢迎使用！'
};

export default zhCN;
