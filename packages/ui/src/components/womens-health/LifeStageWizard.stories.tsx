import type { Meta, StoryObj } from '@storybook/react';
import { LifeStageWizard } from './LifeStageWizard';

const meta: Meta<typeof LifeStageWizard> = {
  title: 'Women\'s Health/LifeStageWizard',
  component: LifeStageWizard,
  parameters: { layout: 'centered', backgrounds: { default: 'light', values: [{ name: 'light', value: '#ffffff' }, { name: 'dark', value: '#0a0a0a' }] } },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { onComplete: (data: any) => console.log('Wizard completed:', data) } };
export const DarkMode: Story = { args: Default.args, parameters: { backgrounds: { default: 'dark' } } };