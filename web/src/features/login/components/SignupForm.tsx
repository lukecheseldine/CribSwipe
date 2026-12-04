import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import { ApiError, loginWithProvider, signup } from '../../../api/account'
import { paths } from '../../../app/paths'
import { buttonClasses } from '../../../components/ui/buttonStyles'
import { Icon } from '../../../components/ui/Icon'
import { isEmail, isMobileNumber } from '../identifier'
import { passwordError } from '../password'
import { requestProviderCredential, type ProviderName } from '../providers'
import { AppleMark, GoogleMark } from './ProviderMarks'
import { AuthField } from './AuthField'
import { FormNotice } from './FormNotice'
import { PasswordField } from './PasswordField'

type AccountMethod = 'email' | 'phone'

const methods = {
  email: {
    label: 'Email',
    placeholder: 'you@example.com',
    autoComplete: 'email',
    empty: 'Enter your email.',
    invalid: 'Enter a valid email.',
    valid: isEmail,
  },
  phone: {
    label: 'Mobile number',
    placeholder: '604 555 0134',
    autoComplete: 'tel',
    empty: 'Enter your mobile number.',
    invalid: 'Enter a valid mobile number.',
    valid: isMobileNumber,
  },
} as const

export function SignupForm() {
  const navigate = useNavigate()
  const [method, setMethod] = useState<AccountMethod | null>(null)
  const [name, setName] = useState('')
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ name?: string; identifier?: string; password?: string }>(
    {}
  )
  const [notice, setNotice] = useState<string | null>(null)

  const chooseProvider = async (provider: ProviderName) => {
    setNotice(null)
    try {
      const credential = await requestProviderCredential(provider)
      await loginWithProvider(credential)
      navigate(paths.discover)
    } catch (error) {
      setNotice(messageFrom(error))
    }
  }

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (!method) return
    const chosen = methods[method]
    const next: typeof errors = {}
    if (name.trim().split(/\s+/).length < 2) next.name = 'Enter your first and last name.'
    if (!identifier.trim()) next.identifier = chosen.empty
    else if (!chosen.valid(identifier)) next.identifier = chosen.invalid
    const passwordMessage = passwordError(password, { required: 'Create a password.' })
    if (passwordMessage) next.password = passwordMessage
    setErrors(next)
    if (Object.keys(next).length > 0) {
      setNotice(null)
      return
    }
    try {
      await signup({ name, identifier, password })
      navigate(paths.discover)
    } catch (error) {
      setNotice(messageFrom(error))
    }
  }

  if (!method) {
    return (
      <div className="mx-auto flex w-full max-w-md min-w-0 flex-col gap-5">
        <Intro />
        <div className="flex flex-col gap-3">
          <OptionButton mark={<Icon name="mail" />} onClick={() => setMethod('email')}>
            Email
          </OptionButton>
          <OptionButton mark={<Icon name="smartphone" />} onClick={() => setMethod('phone')}>
            Mobile number
          </OptionButton>
          <OptionButton mark={<AppleMark />} onClick={() => void chooseProvider('apple')}>
            Apple
          </OptionButton>
          <OptionButton mark={<GoogleMark />} onClick={() => void chooseProvider('google')}>
            Google
          </OptionButton>
        </div>
        {notice && <FormNotice>{notice}</FormNotice>}
        <LoginLink />
      </div>
    )
  }

  const chosen = methods[method]

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="mx-auto flex w-full max-w-md min-w-0 flex-col gap-5"
    >
      <Intro />
      <button
        type="button"
        onClick={() => {
          setMethod(null)
          setErrors({})
          setNotice(null)
        }}
        className="flex w-fit cursor-pointer items-center gap-2 text-label font-medium text-brand"
      >
        <Icon name="arrowLeft" size={16} />
        All registration options
      </button>

      <AuthField
        id="name"
        label="Full name"
        autoComplete="name"
        placeholder="Your first and last name"
        value={name}
        error={errors.name}
        onChange={(event) => setName(event.target.value)}
      />

      <AuthField
        id="identifier"
        label={chosen.label}
        type={method === 'email' ? 'email' : 'tel'}
        autoComplete={chosen.autoComplete}
        placeholder={chosen.placeholder}
        value={identifier}
        error={errors.identifier}
        onChange={(event) => setIdentifier(event.target.value)}
        trailing={
          <Icon
            name={method === 'email' ? 'mail' : 'smartphone'}
            size={18}
            className="text-muted"
          />
        }
      />

      <div className="flex flex-col gap-2">
        <PasswordField
          autoComplete="new-password"
          placeholder="Create a password"
          value={password}
          error={errors.password}
          onChange={setPassword}
        />
        {!errors.password && (
          <p className="text-xs text-muted">Use at least 8 characters, including a number.</p>
        )}
      </div>

      <p className="text-xs leading-relaxed text-muted">
        By signing up, you agree to our <LegalLink to={paths.terms}>Terms of service</LegalLink> and{' '}
        <LegalLink to={paths.privacy}>Privacy policy</LegalLink>.
      </p>

      <button type="submit" className={buttonClasses('primary', 'w-full')}>
        <Icon name="arrowRight" />
        Create account
      </button>
      {notice && <FormNotice>{notice}</FormNotice>}
      <LoginLink />
    </form>
  )
}

function Intro() {
  return (
    <div className="mb-1 flex flex-col gap-4">
      <span className="flex size-12 items-center justify-center rounded-full bg-brand-soft text-brand">
        <Icon name="house" />
      </span>
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl leading-heading">A place to begin.</h1>
        <p className="text-sm text-muted">
          Create an account with email, a mobile number, Google, or Apple.
        </p>
      </div>
    </div>
  )
}

function LoginLink() {
  return (
    <p className="text-center text-sm text-muted">
      Already have an account?{' '}
      <Link to={paths.login} className="font-semibold text-brand hover:underline">
        Log in
      </Link>
    </p>
  )
}

function OptionButton({
  mark,
  children,
  onClick,
}: {
  mark: ReactNode
  children: string
  onClick: () => void
}) {
  return (
    <button type="button" onClick={onClick} className={buttonClasses('secondary', 'w-full')}>
      {mark}
      {children}
    </button>
  )
}

function LegalLink({ to, children }: { to: string; children: string }) {
  return (
    <Link to={to} className="font-medium text-brand hover:underline">
      {children}
    </Link>
  )
}

function messageFrom(error: unknown) {
  if (error instanceof ApiError) return error.message
  if (error instanceof Error && error.message) return error.message
  return 'Something went wrong. Try again.'
}
