import { DeviceMobile } from '@phosphor-icons/react'
import { useId } from 'react'
import { useSpatialInput } from '../spatial'

export function GyroControl() {
  const { gyroAvailable, gyroStatus, toggleGyro } = useSpatialInput()
  const feedbackId = useId()
  if (!gyroAvailable) return null

  const enabled = gyroStatus === 'enabled'
  const waiting = gyroStatus === 'requesting' || gyroStatus === 'waiting'
  const feedback = gyroStatus === 'denied'
    ? '设备未授予传感器权限'
    : gyroStatus === 'unavailable' ? '暂时无法读取设备传感器' : ''

  return (
    <div className="gyro-control">
      <button
        className="gyro-button rounded-full"
        type="button"
        onClick={toggleGyro}
        aria-pressed={enabled}
        aria-describedby={feedback ? feedbackId : undefined}
        disabled={waiting}
      >
        <DeviceMobile aria-hidden="true" size={17} />
        {waiting ? '正在连接传感器' : enabled ? '关闭晃动视差' : '开启晃动视差'}
      </button>
      <span className="gyro-feedback" id={feedbackId} role="status">{feedback}</span>
    </div>
  )
}
