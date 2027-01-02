import type { Meta, StoryObj } from '@storybook/react-vite'
import { Notice } from './Notice'

const meta = {
  component: Notice,
} satisfies Meta<typeof Notice>

export default meta

type Story = StoryObj<typeof meta>

/** What the sign-in screen says to a visitor who has just signed out. */
export const SignedOut: Story = {
  args: { children: 'You are signed out. See you soon.' },
}

/** What the profile screen says to an account that was created a moment ago. */
export const AccountReady: Story = {
  args: { children: 'Your account is ready. Fill in your profile to generate your first CV.' },
}
