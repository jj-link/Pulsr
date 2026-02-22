import { Device } from '@/features/core/types'
import './DeviceSelector.css'

interface DeviceSelectorProps {
  devices: Device[]
  selectedDeviceId: string | null
  onSelectDevice: (deviceId: string) => void
  onCreateDevice?: () => void
}

export function DeviceSelector({
  devices,
  selectedDeviceId,
  onSelectDevice,
  onCreateDevice,
}: DeviceSelectorProps) {
  return (
    <div className="device-selector">
      <select
        className="device-selector-select"
        value={selectedDeviceId || ''}
        onChange={(e) => onSelectDevice(e.target.value)}
      >
        <option value="">Select a device...</option>
        {devices.map((device) => (
          <option key={device.id} value={device.id}>
            {device.name}
          </option>
        ))}
      </select>
      {onCreateDevice && (
        <button className="device-selector-new-btn" onClick={onCreateDevice} type="button">
          + New Device
        </button>
      )}
    </div>
  )
}
