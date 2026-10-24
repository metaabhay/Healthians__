import type { Meta, StoryObj } from '@storybook/react';
import { PackageCard } from './PackageCard';

const meta: Meta<typeof PackageCard> = {
  title: 'Women\'s Health/PackageCard',
  component: PackageCard,
  parameters: { layout: 'centered', backgrounds: { default: 'light', values: [{ name: 'light', value: '#ffffff' }, { name: 'dark', value: '#0a0a0a' }] } },
  tags: ['autodocs'],
  argTypes: { variant: { control: 'select', options: ['default', 'featured', 'compact'] }, showCycleGuidance: { control: 'boolean' } },
};

export default meta;
type Story = StoryObj<typeof meta>;

const mockPackage = {
  id: '1', code: 'PCOS_PANEL', name: 'PCOS Hormonal Panel',
  description: 'Comprehensive hormonal assessment for PCOS diagnosis and monitoring',
  category: 'WOMENS_HEALTH', targetLifeStages: ['REPRODUCTIVE'], targetGenders: ['FEMALE'],
  basePrice: 249900, discountedPrice: 219900,
  biomarkers: ['FSH', 'LH', 'TESTOSTERONE', 'DHEA_S', 'AMH', 'INSULIN_FASTING', 'GLUCOSE_FASTING', 'LIPID_PROFILE'],
  cycleDayGuidance: { FSH: 'Day 2-3', LH: 'Day 2-3', TESTOSTERONE: 'Any day', AMH: 'Any day' },
  isSensitive: true, discreetPackaging: true, requiresFasting: true,
  preparationNotes: 'Fast 10-12 hours. Best done Day 2-3 of menstrual cycle.',
  isActive: true, sortOrder: 1, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
};

export const PCOSPanel: Story = { args: { package: mockPackage, onBook: () => console.log('Book clicked') } };
export const Featured: Story = { args: { ...PCOSPanel.args, variant: 'featured' } };
export const Compact: Story = { args: { ...PCOSPanel.args, variant: 'compact' } };
export const DarkMode: Story = { args: PCOSPanel.args, parameters: { backgrounds: { default: 'dark' } } };