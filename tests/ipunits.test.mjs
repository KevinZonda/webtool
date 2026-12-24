import assert from 'node:assert/strict'
import test from 'node:test'
import { calculateSubnet } from '../src/tools/ip/ip.ts'
import { convertUnit, parseQuantity, units } from '../src/tools/unit/unit.ts'

test('IPv4 networks and dotted masks share the same address bounds', () => {
  const subnet = calculateSubnet('192.168.1.140/26')
  assert.deepEqual(subnet, calculateSubnet('192.168.1.140/255.255.255.192'))
  assert.equal(subnet.network, '192.168.1.128/26')
  assert.equal(subnet.last, '192.168.1.191')
  assert.equal(subnet.usableFirst, '192.168.1.129')
  assert.equal(subnet.usableLast, '192.168.1.190')
  assert.equal(subnet.usable, 62n)
})

test('handles full IPv4 space, point-to-point links and single addresses', () => {
  assert.equal(calculateSubnet('0.0.0.0/0').total, 4294967296n)
  assert.equal(calculateSubnet('192.0.2.1/31').usable, 2n)
  assert.equal(calculateSubnet('192.0.2.1').usable, 1n)
  assert.equal(calculateSubnet('255.255.255.255/32').last, '255.255.255.255')
})

test('keeps exact IPv6 totals, including the full address space', () => {
  const subnet = calculateSubnet('2001:db8:1234:abcd::f/64')
  assert.equal(subnet.network, '2001:db8:1234:abcd::/64')
  assert.equal(subnet.last, '2001:db8:1234:abcd:ffff:ffff:ffff:ffff')
  assert.equal(subnet.usable, 18446744073709551616n)
  assert.equal(calculateSubnet('::/0').total, 2n ** 128n)
  assert.equal(calculateSubnet('::1/128').usable, 1n)
  assert.equal(calculateSubnet('::ffff:192.0.2.1/125').first, '::ffff:c000:200')
  assert.equal(calculateSubnet('::192.0.2.1/125').first, '::c000:200')
})

test('rejects partial IPs, noncontiguous subnet masks and invalid prefixes', () => {
  for (const input of ['127.1', '0x7f000001', '192.0.2.1/255.0.255.0', '2001:db8::/129', '192.0.2.1/33', '::1/', '::/1/2']) {
    assert.throws(() => calculateSubnet(input))
  }
})

test('unit conversions handle binary and decimal storage, offsets and common measures', () => {
  const all = Object.values(units).flat()
  const lookup = symbol => all.find(unit => unit[0] === symbol)
  for (const [input, from, to, expected] of [
    [1, 'MiB', 'B', '1048576'], [1, 'MB', 'B', '1000000'], [1, 'B', 'bit', '8'],
    [1, 'h', 'ms', '3600000'], [1, 'mi', 'm', '1609.344'], [1, 'lb', 'g', '453.59237'],
    [36, 'km/h', 'm/s', '10'], [1, 'ha', 'm²', '10000'], [1, 'L', 'cm³', '1000'],
    [-40, '°C', '°F', '-40'], [32, '°F', 'K', '273.15'], [-459.67, '°F', 'K', '0'],
  ]) assert.equal(convertUnit(input, lookup(from), lookup(to)), expected)
  assert.equal(parseQuantity(' -1.2e-3 '), -0.0012)
  for (const text of ['', '0xff', '1abc', 'Infinity', 'NaN', '1e999']) assert.throws(() => parseQuantity(text))
})
