import { localZone, zones } from '../utils/zones'

export function ZoneField({ value, onChange }: { value: string, onChange: (zone: string) => void }) {
  return (
    <label className="tool-field">时区
      <select value={value} onChange={e => onChange(e.target.value)}>
        {zones.map(zone => <option key={zone} value={zone}>{zone === localZone ? '本地 · ' : ''}{zone}</option>)}
      </select>
    </label>
  )
}
