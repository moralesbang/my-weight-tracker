type WeightAssessment = {
  bmi: number
  category: string
  tone: 'healthy' | 'warning'
  minKg: number
  maxKg: number
}

const HEALTHY_MIN_BMI = 18.5
const HEALTHY_MAX_BMI = 25

const adultCategories = [
  { minimum: 40, category: 'Class 3 obesity', tone: 'warning' },
  { minimum: 35, category: 'Class 2 obesity', tone: 'warning' },
  { minimum: 30, category: 'Class 1 obesity', tone: 'warning' },
  { minimum: HEALTHY_MAX_BMI, category: 'Overweight', tone: 'warning' },
  { minimum: HEALTHY_MIN_BMI, category: 'Healthy weight', tone: 'healthy' },
] as const

export function assessWeight(kg: number, heightCm: number, age: number): WeightAssessment | null {
  if (
    !Number.isFinite(age) ||
    age < 20 ||
    !Number.isFinite(kg) ||
    kg <= 0 ||
    !Number.isFinite(heightCm) ||
    heightCm <= 0
  ) {
    return null
  }

  const heightCmSquared = heightCm ** 2
  const bmi = (kg * 10_000) / heightCmSquared
  const minTenths = Math.ceil((HEALTHY_MIN_BMI * heightCmSquared) / 1_000)
  // The upper limit is exclusive, even if it falls on an exact tenth.
  const maxTenths = Math.ceil((HEALTHY_MAX_BMI * heightCmSquared) / 1_000) - 1
  if (
    !Number.isFinite(bmi) ||
    bmi <= 0 ||
    !Number.isSafeInteger(maxTenths) ||
    minTenths > maxTenths
  ) {
    return null
  }

  const { category, tone } = adultCategories.find(({ minimum }) => bmi >= minimum) ?? {
    category: 'Underweight',
    tone: 'warning',
  }

  return { bmi, category, tone, minKg: minTenths / 10, maxKg: maxTenths / 10 }
}

// Avoid showing a rounded BMI that appears to be in the next category.
export function formatBmi(bmi: number): string {
  const rounded = bmi.toFixed(1)
  const boundary = adultCategories.find(
    ({ minimum }) => bmi < minimum && Number(rounded) >= minimum,
  )
  return boundary ? `< ${boundary.minimum}` : rounded
}
