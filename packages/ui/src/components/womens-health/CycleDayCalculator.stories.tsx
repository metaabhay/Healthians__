import type { Meta, StoryObj } from '@storybook/react';
import { CycleDayCalculator } from './CycleDayCalculator';

const meta: Meta<typeof CycleDayCalculator> = {
  title: 'Women\'s Health/CycleDayCalculator',
  component: CycleDayCalculator,
  parameters: { layout: 'centered', backgrounds: { default: 'light', values: [{ name: 'light', value: '#ffffff' }, { name: 'dark', value: '#0a0a0a' }] } },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { packageBiomarkers: ['FSH', 'LH', 'AMH', 'TESTOSTERONE', 'PROGESTERONE'] } };
export const WithResult: Story = {
  args: { packageBiomarkers: ['FSH', 'LH', 'AMH'] },
  play: async ({ canvasElement }) => {
    const input = canvasElement.querySelector('input[type="date"]') as HTMLInputElement | null;
    if (input) {
      const date = new Date();
      date.setDate(date.getDate() - 2);
      input.value = date.toISOString().split('T')[0];
      input.dispatchEvent(new Event('change', { bubbles: true }));
      const button = canvasElement.querySelector('button');
      button?.click();
    }
  },
};
export const DarkMode: Story = { args: Default.args, parameters: { backgrounds: { default: 'dark' } } };