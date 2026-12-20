import { definePreview } from '@storybook/react-vite'
import '../src/styles/nocturne.css'

/**
 * The design system styles `body`, so this import is what gives every story the
 * dark ground its component is drawn against. Nothing else is global: each
 * component brings its own CSS module with it.
 */
export default definePreview({})
