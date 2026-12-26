# Body mass index calculation

My Weight Tracker calculates BMI by dividing weight in kilograms by height in meters squared. It determines the category from the unrounded BMI. The CDC thresholds apply to adults aged 20 and older. [CDC adult BMI categories](https://www.cdc.gov/bmi/adult-calculator/bmi-categories.html)

| Category | BMI (kg/m²) |
| --- | --- |
| Underweight | Below 18.5 |
| Healthy weight | 18.5 to below 25 |
| Overweight | 25 to below 30 |
| Class 1 obesity | 30 to below 35 |
| Class 2 obesity | 35 to below 40 |
| Class 3 obesity | 40 or higher |

The reference range shows the lowest and highest weights, in tenths of a kilogram, that give a BMI of at least 18.5 and below 25. At 170 cm, both 53.5 kg and 72.2 kg fall within the range.

My Weight Tracker skips BMI assessments for people under 20. For ages 2 to 19, the CDC interprets BMI using age- and sex-specific percentiles. [CDC child and teen BMI categories](https://www.cdc.gov/bmi/child-teen-calculator/bmi-categories.html)

## Local calculation and privacy

HealthCalcsHub documents a public BMI API that requires no account or API key. Its server receives the weight and height in each request. My Weight Tracker applies the formula and thresholds on the device, so the calculation works offline and keeps weight, height, and age on the device. [HealthCalcsHub API documentation](https://healthcalcshub.com/fitness/en/new-delhi/api/)

## Interpreting the result

BMI is a screening measure. It uses total body weight, including fat, muscle, and bone. A diagnosis requires a clinical assessment, which can include medical history, a physical examination, and lab results. The reference weight range helps interpret the BMI category at a given height. [CDC overview of BMI](https://www.cdc.gov/bmi/about/index.html)

## Display rules

The latest entry determines the category. A check icon and green label indicate the reference range. A warning icon, text label and warm red background identify values outside it. Gender is a profile preference and does not enter the adult formula. The app shows a range because BMI alone cannot determine a personal target weight.

The display normally rounds BMI to one decimal. If rounding would cross a threshold, the label shows a strict upper bound. For example, a BMI of 24.98 appears as **BMI < 25** and remains in the healthy weight category.
