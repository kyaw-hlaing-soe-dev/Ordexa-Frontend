import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { beforeEach, expect, it } from 'vitest'
import i18n from '@/i18n'
import { MarketingAnalystPage } from '../pages/marketing-analyst-page'

beforeEach(async () => {
  await i18n.changeLanguage('en')
})

it('does not present demo research in an authenticated workspace', () => {
  render(
    <MemoryRouter>
      <MarketingAnalystPage businessId="business-1" />
    </MemoryRouter>,
  )

  expect(screen.getByText('Live marketing research is unavailable')).toBeVisible()
  expect(screen.getByText(/does not use demo research/)).toBeVisible()
  expect(screen.queryByRole('button', { name: 'Analyze My Market' })).not.toBeInTheDocument()
})
