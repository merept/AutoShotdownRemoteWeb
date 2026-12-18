import { App as AntApp, Button, Card, ConfigProvider, Skeleton } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import { useEffect, useRef, useState } from 'react'
import HomePage from '../pages/HomePage'
import DeviceControl from '../features/device-control/DeviceControl'
import { useTaskMessages } from '../features/device-control/useTaskMessages'
import TopBar from './TopBar'
import { controlPages, currentPage, isControlPage } from './navigation'
import AccountEntry from '../features/account/AccountEntry'
import CredentialsPage from '../features/account/CredentialsPage'
import ProfilePage from '../features/account/ProfilePage'
import { AccountError, accountProfile, accountWrite, errorMessage, type Profile } from '../features/account/api'
import { useDevices } from './useDevices'
import './app.css'

export default function App() {
  return (
    <ConfigProvider locale={zhCN} theme={{ token: {
      colorPrimary: '#1677ff',
      borderRadius: 10,
      fontFamily: '"Segoe UI", "Microsoft YaHei", sans-serif',
    } }}>
      <AntApp message={{ top: 'calc(var(--web-header-height) + 12px)', maxCount: 3 }}>
        <RemoteApp />
      </AntApp>
    </ConfigProvider>
  )
}

function RemoteApp() {
  const { message } = AntApp.useApp()
  const [requested, setRequested] = useState(currentPage)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [accountState, setAccountState] = useState<'loading' | 'ready' | 'error'>('loading')
  const [loggingOut, setLoggingOut] = useState(false)
  const [loginEmail, setLoginEmail] = useState<string>()
  const returnTo = useRef('#/')
  const [accountAttempt, setAccountAttempt] = useState(0)
  const { devices, device, setSelected, ready, connected } = useDevices(profile?.id)
  const page = !device && isControlPage(requested) ? 'home' : requested
  const viewingAccount = requested === 'account'
  useTaskMessages(devices, isControlPage(page) ? device?.id : undefined)

  useEffect(() => {
    const ended = () => {
      setProfile(null)
      setAccountState('ready')
      returnTo.current = '#/'
      navigate('#/login', true)
    }
    window.addEventListener('account-session-ended', ended)
    return () => window.removeEventListener('account-session-ended', ended)
  }, [])

  function navigate(hash: string, replace = false) {
    if (replace) {
      window.history.replaceState(null, '', hash)
      setRequested(currentPage())
    } else {
      window.location.hash = hash
    }
  }

  useEffect(() => {
    const syncPage = () => setRequested(currentPage())
    window.addEventListener('hashchange', syncPage)
    return () => window.removeEventListener('hashchange', syncPage)
  }, [])

  useEffect(() => {
    if (ready && !device && isControlPage(requested)) {
      window.history.replaceState(null, '', '#/')
      setRequested('home')
    }
  }, [device, ready, requested])

  useEffect(() => {
    let active = true
    void accountProfile().then(account => {
      if (!active) return
      setProfile(account)
      setAccountState('ready')
    }).catch(error => {
      if (!active) return
      if (error instanceof AccountError && error.status === 401) {
        setProfile(null)
        setAccountState('ready')
      } else {
        setAccountState('error')
      }
    })
    return () => { active = false }
  }, [accountAttempt, viewingAccount])

  useEffect(() => {
    if (requested === 'account' && accountState === 'ready' && !profile) {
      returnTo.current = '#/account'
      navigate('#/login', true)
    }
  }, [accountState, profile, requested])

  function loginEntry() {
    returnTo.current = isControlPage(page) ? controlPages[page].path : '#/'
    navigate('#/login')
  }

  function loggedIn(account: Profile) {
    setProfile(account)
    setAccountState('ready')
    setLoginEmail(undefined)
    navigate(returnTo.current, true)
    returnTo.current = '#/'
  }

  async function logout() {
    setLoggingOut(true)
    try {
      await accountWrite('/auth/logout', 'POST')
      setProfile(null)
      returnTo.current = '#/'
      navigate('#/', true)
      void message.success('已退出登录。')
    } catch (error) {
      void message.error(errorMessage(error, '退出失败，请重试。'))
    } finally {
      setLoggingOut(false)
    }
  }

  useEffect(() => {
    if (!ready) return
    if (connected) {
      message.destroy('connection')
      return
    }
    const timer = setTimeout(() => {
      void message.warning({ key: 'connection', content: '正在重新连接远控服务。' })
    }, 4000)
    return () => clearTimeout(timer)
  }, [connected, message, ready])

  return (
    <>
      <TopBar page={page} enabled={!!device} account={
        <AccountEntry profile={profile} loading={accountState === 'loading'} busy={loggingOut}
          onLogin={loginEntry} onLogout={() => void logout()} />
      } />
      <main className="web-main">
        {(page === 'login' || page === 'register') && (
          profile ? <Card className="credentials-card"><a href="#/account">前往我的账号</a></Card>
            : <CredentialsPage key={page} registering={page === 'register'} email={loginEmail} onLogin={loggedIn}
              onRegistered={email => {
                setLoginEmail(email)
                navigate('#/login', true)
              }} />
        )}
        {page === 'account' && (
          profile && accountState !== 'error' ? <ProfilePage key={profile.id} profile={profile} onUpdate={setProfile} onSessionEnded={() => {
            setProfile(null)
            returnTo.current = '#/account'
            navigate('#/login', true)
          }} />
            : <Card className="credentials-card" title="我的账号">
              {accountState === 'error' ? <Button onClick={() => {
                setAccountState('loading')
                setAccountAttempt(value => value + 1)
              }}>重新加载账号</Button> : <Skeleton active />}
            </Card>
        )}
        {page === 'home' && (
          <HomePage devices={devices} ready={ready} connected={connected} signedIn={!!profile} onLogin={loginEntry} />
        )}
        {isControlPage(page) && device && (
          <DeviceControl key={`${device.id}:${page}`} devices={devices} device={device} connected={connected} mode={page}
            onDeviceSelect={setSelected} />
        )}
      </main>
    </>
  )
}
