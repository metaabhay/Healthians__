import type { Meta, StoryObj } from '@storybook/react';
import { InterpretationCard } from './InterpretationCard';

const meta: Meta<typeof InterpretationCard> = {
  title: 'Women\'s Health/InterpretationCard',
  component: InterpretationCard,
  parameters: { layout: 'centered', backgrounds: { default: 'light', values: [{ name: 'light', value: '#ffffff' }, { name: 'dark', value: '#0a0a0a' }] } },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof meta>;

const mockData = {
  biomarkerCode: 'TESTOSTERONE',
  value: 85,
  unit: 'ng/dL',
  referenceRange: { min: 15, max: 70, context: 'FEMALE, REPRODUCTIVE AGE' },
  flag: 'HIGH',
  interpretation: 'Elevated testosterone levels. In reproductive-age women, this may indicate PCOS or other androgen excess conditions. Consider follow-up with free testosterone and SHBG. Discuss with your gynecologist.',
  severity: 'MODERATE' as const,
  actionItems: ['Book follow-up consultation with gynecologist', 'Consider free testosterone and SHBG testing', 'Review with PCOS panel results'],
  cycleDayContext: 12,
  trend: [{ date: '2024-02-01', value: 72 }, { date: '2024-05-01', value: 78 }, { date: '2024-08-01', value: 85 }],
};

export const HighTestosterone: Story = { args: { data: mockData } };
export const NormalRange: Story = { args: { data: { ...mockData, value: 45, flag: 'NORMAL', severity: 'INFO' as const, interpretation: 'Testosterone levels are within normal range for reproductive-age women.' } } };
export const Severe: Story = { args: { data: { ...mockData, value: 120, severity: 'SEVERE' as const } } };
export const DarkMode: Story = { args: mockData, parameters: { backgrounds: { default: 'dark' } } };