import { Select } from '@kevinzonda/design'
import { localZone, zones } from '../utils/zones'

const options = zones.map(value => ({ value, label: value === localZone ? `本地 · ${value}` : value }))

export function ZoneField({ value, onChange }: { value: string, onChange: (zone: string) => void }) {
  return <Select label="时区" labelSize="s" value={value} onChange={onChange} options={options} />
}
