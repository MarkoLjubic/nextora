import type { Meta, StoryObj } from '@storybook/react-vite'
import { PasswordStrength } from './PasswordStrength'

/**
 * The component takes the password rather than a score, and works the four bars
 * out itself — so each story is the password that reaches that many points.
 */
const meta = {
  component: PasswordStrength,
} satisfies Meta<typeof PasswordStrength>

export default meta

type Story = StoryObj<typeof meta>

/** Nothing typed yet: no bars, and the rule stated instead of a verdict. */
export const Empty: Story = {
  args: { password: '' },
}

/** Long enough and nothing else. */
export const OnePoint: Story = {
  args: { password: 'abcdefgh' },
}

/** Length and both cases. */
export const TwoPoints: Story = {
  args: { password: 'Abcdefgh' },
}

/** Three points is where the bars turn solid accent. */
export const ThreePoints: Story = {
  args: { password: 'Abcdefg1' },
}

/** Everything the score looks for. */
export const FourPoints: Story = {
  args: { password: 'Abcdefg1!' },
}
