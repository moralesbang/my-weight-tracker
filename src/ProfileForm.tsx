import { useState } from 'react'
import { ArrowRight, Check, ChevronDown, UserRound, VenusAndMars } from 'lucide-react'
import {
  Button,
  FieldError,
  Group,
  Input,
  Label,
  ListBox,
  ListBoxItem,
  Popover,
  Select,
  SelectValue,
  TextField,
  Form,
} from 'react-aria-components'
import type { Profile } from './storage'

const genders = ['Woman', 'Man', 'Non-binary', 'Other', 'Prefer not to say']

function integerBetween(min: number, max: number) {
  return (value: string) =>
    /^\d+$/.test(value) && +value >= min && +value <= max
      ? null
      : `Enter a whole number from ${min} to ${max}.`
}

export function ProfileForm({
  initial,
  onSave,
}: {
  initial?: Profile
  onSave: (profile: Profile) => void
}) {
  const [gender, setGender] = useState<string | null>(initial?.gender ?? null)
  return (
    <Form
      className="profile-form"
      onSubmit={(event) => {
        event.preventDefault()
        const fields = new FormData(event.currentTarget)
        if (gender)
          onSave({
            name: String(fields.get('name')).trim(),
            gender,
            age: Number(fields.get('age')),
            heightCm: Number(fields.get('height')),
          })
      }}
    >
      <TextField
        name="name"
        autoComplete="given-name"
        isRequired
        maxLength={60}
        defaultValue={initial?.name}
        validate={(name) => (name.trim() ? null : 'Enter your name.')}
      >
        <Label>Name</Label>
        <Group className="control">
          <UserRound />
          <Input placeholder="Your name" />
        </Group>
        <FieldError>Enter your name.</FieldError>
      </TextField>
      <Select
        isRequired
        placeholder="Select gender"
        value={gender}
        onChange={(key) => setGender(key == null ? null : String(key))}
      >
        <Label>Gender</Label>
        <Button className="control">
          <VenusAndMars />
          <SelectValue />
          <ChevronDown />
        </Button>
        <FieldError>Choose an option.</FieldError>
        <Popover className="options" placement="bottom" offset={6}>
          <ListBox>
            {genders.map((item) => (
              <ListBoxItem id={item} key={item} textValue={item}>
                {({ isSelected }) => (
                  <>
                    {item}
                    {isSelected && <Check />}
                  </>
                )}
              </ListBoxItem>
            ))}
          </ListBox>
        </Popover>
      </Select>
      <div className="pair">
        <TextField
          name="age"
          isRequired
          inputMode="numeric"
          validate={integerBetween(1, 120)}
          defaultValue={initial?.age.toString()}
        >
          <Label>Age</Label>
          <Group className="control">
            <Input placeholder="e.g. 28" />
            <span>years</span>
          </Group>
          <FieldError>Enter 1–120 years.</FieldError>
        </TextField>
        <TextField
          name="height"
          isRequired
          inputMode="numeric"
          validate={integerBetween(30, 270)}
          defaultValue={initial?.heightCm.toString()}
        >
          <Label>Height</Label>
          <Group className="control">
            <Input placeholder="e.g. 170" />
            <span>cm</span>
          </Group>
          <FieldError>Enter 30–270 cm.</FieldError>
        </TextField>
      </div>
      <Button type="submit" className="primary">
        {initial ? 'Save changes' : 'Get started'}
        {!initial && <ArrowRight />}
      </Button>
    </Form>
  )
}
