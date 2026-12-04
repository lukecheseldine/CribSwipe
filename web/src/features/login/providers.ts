export type ProviderName = 'google' | 'apple'

type ProviderCredential = {
  provider: ProviderName
  idToken: string
  name?: string
}

type GoogleAccounts = {
  accounts: {
    id: {
      initialize: (config: {
        client_id: string
        callback: (response: { credential?: string }) => void
      }) => void
      prompt: (moment: (notification: GoogleMoment) => void) => void
    }
  }
}

type GoogleMoment = {
  isNotDisplayed: () => boolean
  isSkippedMoment: () => boolean
  isDismissedMoment: () => boolean
}

type AppleAuthorization = {
  auth: {
    init: (config: {
      clientId: string
      scope: string
      redirectURI: string
      usePopup: boolean
    }) => void
    signIn: () => Promise<{
      authorization: { id_token: string }
      user?: { name?: { firstName?: string; lastName?: string } }
    }>
  }
}

declare global {
  interface Window {
    google?: GoogleAccounts
    AppleID?: AppleAuthorization
  }
}

const scripts = {
  google: 'https://accounts.google.com/gsi/client',
  apple: 'https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/en_US/appleid.auth.js',
}

export function providerClientId(provider: ProviderName) {
  const value =
    provider === 'google'
      ? import.meta.env.VITE_GOOGLE_CLIENT_ID
      : import.meta.env.VITE_APPLE_CLIENT_ID
  return typeof value === 'string' ? value.trim() : ''
}

export async function requestProviderCredential(
  provider: ProviderName
): Promise<ProviderCredential> {
  const clientId = providerClientId(provider)
  if (!clientId) throw new Error('This isn’t connected yet.')
  await loadScript(scripts[provider])
  if (provider === 'google') return { provider, ...(await googleCredential(clientId)) }
  return { provider, ...(await appleCredential(clientId)) }
}

function loadScript(src: string) {
  const existing = document.querySelector(`script[src="${src}"]`)
  if (existing) return Promise.resolve()
  return new Promise<void>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = src
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('Something went wrong. Try again.'))
    document.head.appendChild(script)
  })
}

function googleCredential(clientId: string) {
  const google = window.google
  if (!google) return Promise.reject(new Error('Something went wrong. Try again.'))
  return new Promise<Pick<ProviderCredential, 'idToken'>>((resolve, reject) => {
    let settled = false
    const finish = (settle: () => void) => {
      if (settled) return
      settled = true
      settle()
    }
    google.accounts.id.initialize({
      client_id: clientId,
      callback: (response) => {
        if (response.credential) finish(() => resolve({ idToken: response.credential as string }))
        else finish(() => reject(new Error('Something went wrong. Try again.')))
      },
    })
    google.accounts.id.prompt((notification) => {
      if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
        finish(() => reject(new Error('This isn’t connected yet.')))
      } else if (notification.isDismissedMoment()) {
        finish(() => reject(new Error('Try again, or use email or a mobile number.')))
      }
    })
  })
}

async function appleCredential(clientId: string) {
  const apple = window.AppleID
  if (!apple) throw new Error('Something went wrong. Try again.')
  apple.auth.init({
    clientId,
    scope: 'name email',
    redirectURI: window.location.origin,
    usePopup: true,
  })
  try {
    const result = await apple.auth.signIn()
    const name = [result.user?.name?.firstName, result.user?.name?.lastName]
      .filter(Boolean)
      .join(' ')
    return { idToken: result.authorization.id_token, name: name || undefined }
  } catch {
    throw new Error('Try again, or use email or a mobile number.')
  }
}
