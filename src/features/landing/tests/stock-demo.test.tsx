import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { StockDemo } from '../components/stock-demo'
import { landingCopy } from '../data/landing-copy'

describe('StockDemo', () => {
  it('walks through chat intake, item review, confirmed save, and replay', async () => {
    const user = userEvent.setup()
    render(<StockDemo text={landingCopy.en} />)

    expect(screen.getByText('8')).toBeInTheDocument()
    expect(screen.getByText('Opening balance')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Paste confirmed chat/i }))
    expect(screen.getByText('8')).toBeInTheDocument()
    expect(screen.getByText('Confirmed chat pasted')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Pick two tees/i }))
    expect(screen.getByText('8')).toBeInTheDocument()
    expect(screen.getByText('Items and quantity reviewed')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Save confirmed order/i }))
    expect(screen.getByText('6')).toBeInTheDocument()
    expect(screen.getByText('CONFIRMED order saved')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Replay demo/i }))
    expect(screen.getByText('8')).toBeInTheDocument()
  })

  it('renders Myanmar Unicode copy properly', () => {
    render(<StockDemo text={landingCopy.my} />)
    expect(screen.getByText(landingCopy.my.ledger)).toBeInTheDocument()
    expect(screen.getByText(landingCopy.my.item)).toBeInTheDocument()
  })
})
