import { defineMain } from '@storybook/react-vite/node'

export default defineMain({
  stories: ['../src/**/*.stories.tsx'],
  framework: '@storybook/react-vite',
  // Storybook reports anonymous usage on every dev run and build otherwise.
  core: { disableTelemetry: true },
})
