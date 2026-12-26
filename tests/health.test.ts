import assert from 'node:assert/strict'
import { test } from 'node:test'
import { assessWeight, formatBmi } from '../src/health.ts'

test('applies every BMI threshold starting at age 20', () => {
  const cases = [
    { kg: 73.9, category: 'Underweight', tone: 'warning' },
    { kg: 74, category: 'Healthy weight', tone: 'healthy' },
    { kg: 99.9, category: 'Healthy weight', tone: 'healthy' },
    { kg: 100, category: 'Overweight', tone: 'warning' },
    { kg: 119.9, category: 'Overweight', tone: 'warning' },
    { kg: 120, category: 'Class 1 obesity', tone: 'warning' },
    { kg: 139.9, category: 'Class 1 obesity', tone: 'warning' },
    { kg: 140, category: 'Class 2 obesity', tone: 'warning' },
    { kg: 159.9, category: 'Class 2 obesity', tone: 'warning' },
    { kg: 160, category: 'Class 3 obesity', tone: 'warning' },
  ]

  for (const { kg, category, tone } of cases) {
    assert.deepEqual(assessWeight(kg, 200, 20), {
      bmi: kg / 4,
      category,
      tone,
      minKg: 74,
      maxKg: 99.9,
    })
  }
})

test('rounds the reference range inward to tenths of a kilogram', () => {
  const result = assessWeight(67, 170, 38)
  assert.ok(result)
  assert.equal(result.minKg, 53.5)
  assert.equal(result.maxKg, 72.2)

  assert.equal(assessWeight(53.4, 170, 38)?.category, 'Underweight')
  assert.equal(assessWeight(53.5, 170, 38)?.category, 'Healthy weight')
  assert.equal(assessWeight(72.2, 170, 38)?.category, 'Healthy weight')
  assert.equal(assessWeight(72.3, 170, 38)?.category, 'Overweight')
})

test('preserves BMI precision and accepts fractional centimeters', () => {
  const result = assessWeight(72.31, 170.1, 38)
  assert.ok(result)
  assert.ok(Math.abs(result.bmi - 72.31 / 1.701 ** 2) < 1e-12)
  assert.ok(result.bmi < 25)
  assert.equal(result.category, 'Healthy weight')
})

test('returns null for people under 20 and invalid inputs', () => {
  assert.equal(assessWeight(67, 170, 19.99), null)
  assert.equal(assessWeight(67, 170, 0), null)
  assert.equal(assessWeight(67, 170, Infinity), null)
  assert.equal(assessWeight(67, 170, NaN), null)
  assert.equal(assessWeight(0, 170, 20), null)
  assert.equal(assessWeight(-67, 170, 20), null)
  assert.equal(assessWeight(Infinity, 170, 20), null)
  assert.equal(assessWeight(67, 0, 20), null)
  assert.equal(assessWeight(67, -170, 20), null)
  assert.equal(assessWeight(67, NaN, 20), null)
})

test('keeps rounded BMI labels on the correct side of a category boundary', () => {
  assert.equal(formatBmi(24.98), '< 25')
  assert.equal(formatBmi(25), '25.0')
  assert.equal(formatBmi(18.47), '< 18.5')
  assert.equal(formatBmi(21.86), '21.9')
})
