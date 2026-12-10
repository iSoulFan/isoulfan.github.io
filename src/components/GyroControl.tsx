import { DeviceMobile } from '@phosphor-icons/react'
import { useId } from 'react'
import { ui } from '../data/site'
import { useSpatialInput } from '../spatial'

export function GyroControl() {
  const { gyroAvailable, gyroStatus, toggleGyro } = useSpatialInput()
  const feedbackId = useId()
  if (!gyroAvailable) return null

  const enabled = gyroStatus === 'enabled'
  const waiting = gyroStatus === 'requesting' || gyroStatus === 'waiting'
  const feedback = gyroStatus === 'denied'
    ? ui.gyroDenied
    : gyroStatus === 'unavailable' ? ui.gyroUnavailable : ''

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
        {waiting ? ui.gyroWaiting : enabled ? ui.gyroOff : ui.gyroOn}
      </button>
      <span className="gyro-feedback" id={feedbackId} role="status">{feedback}</span>
    </div>
  )
}
