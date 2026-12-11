/** English strings. Keep keys in sync with zh-CN.ts (checked by locales.test.ts). */
const enUS: Record<string, string> = {
	// App shell
	'app.loading': 'Loading...',
	'app.pageTitle': 'GARM - GitHub Actions Runner Manager',
	'app.redirectingInit': 'Redirecting to initialization...',
	'app.redirectingLogin': 'Redirecting to login...',
	'app.language': 'Language',
	'app.languageAuto': 'Follow VOS',

	// Navigation
	'nav.dashboard': 'Dashboard',
	'nav.repositories': 'Repositories',
	'nav.organizations': 'Organizations',
	'nav.enterprises': 'Enterprises',
	'nav.pools': 'Pools',
	'nav.scalesets': 'Scale Sets',
	'nav.runners': 'Runners',
	'nav.credentials': 'Credentials',
	'nav.endpoints': 'Endpoints',
	'nav.providers': 'Providers',
	'nav.templates': 'Runner Install Templates',
	'nav.objects': 'Object Storage',
	'nav.logout': 'Logout',
	'nav.openMenu': 'Open main menu',
	'nav.closeMenu': 'Close menu',

	// WebSocket status
	'status.live': 'Live Updates',
	'status.connecting': 'Connecting',
	'status.unavailable': 'Updates Unavailable',
	'status.manual': 'Manual Refresh',
	'status.liveShort': 'Live updates enabled',
	'status.connectingShort': 'Connecting to live updates',
	'status.unavailableShort': 'Live updates unavailable',
	'status.manualShort': 'Manual refresh mode',

	// Theme toggle
	'theme.system': 'Theme: System (follows the OS) — click for Light',
	'theme.light': 'Theme: Light — click for Dark',
	'theme.dark': 'Theme: Dark — click for System',

	// Login
	'login.heading': 'Sign in to GARM',
	'login.pageTitle': 'Login - GARM',
	'login.subtitle': 'GitHub Actions Runner Manager',
	'login.username': 'Username',
	'login.password': 'Password',
	'login.submit': 'Sign in',
	'login.submitting': 'Signing in...',
	'login.missingFields': 'Please enter both username and password',

	// First-run initialization
	'init.pageTitle': 'Initialize GARM - First Run Setup',
	'init.heading': 'Welcome to GARM',
	'init.subtitle': 'Complete the first-run setup to get started',
	'init.infoTitle': 'First-Run Initialization',
	'init.infoBody':
		'GARM needs to be initialized before first use. This will create the admin user and generate a unique controller ID for this installation.',
	'init.username': 'Username',
	'init.usernamePlaceholder': 'Enter admin username',
	'init.usernameRequired': 'Username is required',
	'init.email': 'Email Address',
	'init.emailPlaceholder': 'admin@example.com',
	'init.emailInvalid': 'Please enter a valid email address',
	'init.fullName': 'Full Name',
	'init.fullNamePlaceholder': 'Enter full name',
	'init.fullNameRequired': 'Full name is required',
	'init.password': 'Password',
	'init.passwordPlaceholder': 'Choose a strong password',
	'init.passwordTooShort': 'Password must be at least 8 characters long',
	'init.confirmPassword': 'Confirm Password',
	'init.confirmPasswordPlaceholder': 'Confirm your password',
	'init.passwordMismatch': 'Passwords do not match',
	'init.advanced': 'Advanced Configuration (Optional)',
	'init.metadataUrl': 'Metadata URL',
	'init.metadataHelp': 'URL where runners can fetch metadata and setup information.',
	'init.callbackUrl': 'Callback URL',
	'init.callbackHelp': 'URL where runners send status updates and lifecycle events.',
	'init.webhookUrl': 'Webhook URL',
	'init.webhookHelp':
		'URL where GitHub/Gitea will send webhook events for job notifications.',
	'init.agentUrl': 'Agent URL',
	'init.agentHelp':
		'URL where GARM agents will connect. Must allow websocket connections.',
	'init.incomplete': 'Please complete all required fields',
	'init.needUsername': 'Enter a username',
	'init.needEmail': 'Enter a valid email address',
	'init.needFullName': 'Enter your full name',
	'init.needPassword': 'Enter a password with at least 8 characters',
	'init.needConfirm': 'Confirm your password',
	'init.submit': 'Initialize GARM',
	'init.submitting': 'Initializing...',
	'init.footnote':
		'This will create the admin user, generate a unique controller ID, and configure the required URLs for your GARM installation.',
	'init.footnoteWarning': 'Make sure to remember these credentials as they cannot be recovered.',
	'init.toastTitle': 'GARM Initialized',
	'init.toastBody': 'GARM has been successfully initialized. Welcome!'
};

export default enUS;
