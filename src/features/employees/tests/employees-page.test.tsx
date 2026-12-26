import { I18nextProvider } from 'react-i18next'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import i18n from '@/i18n'
import { useEmployees } from '../hooks/use-employees'
import { EmployeesPage } from '../pages/employees-page'

vi.mock('../hooks/use-employees', () => ({ useEmployees: vi.fn() }))

const useEmployeesMock = vi.mocked(useEmployees)

function renderPage() {
  return render(
    <I18nextProvider i18n={i18n}>
      <EmployeesPage
        businessId="business-id"
        currentUserId="owner-user"
        title="Employees"
        menuButton={<button type="button">Menu</button>}
      />
    </I18nextProvider>,
  )
}

describe('EmployeesPage invitations', () => {
  const invite = vi.fn()
  const revoke = vi.fn()

  beforeEach(async () => {
    await i18n.changeLanguage('en')
    vi.clearAllMocks()
    useEmployeesMock.mockReturnValue({
      query: { data: [], isPending: false, isError: false },
      mutation: { isPending: false, isError: false, isSuccess: false, mutate: vi.fn() },
      invitations: {
        data: [
          {
            id: 'orginv_test',
            email: 'staff@example.test',
            role: 'STAFF',
            status: 'pending',
            createdAt: '2026-12-20T00:00:00.000Z',
            expiresAt: '2027-01-20T00:00:00.000Z',
          },
        ],
        isPending: false,
        isError: false,
        refetch: vi.fn(),
      },
      inviteMutation: {
        isPending: false,
        isError: false,
        mutate: invite.mockImplementation((_input, options) => options?.onSuccess?.()),
      },
      revokeInvitationMutation: {
        isPending: false,
        isError: false,
        mutate: revoke.mockImplementation((_id, options) => options?.onSuccess?.()),
      },
    } as never)
  })

  it('submits an invitation with the selected role and shows pending invitations', async () => {
    const user = userEvent.setup()
    renderPage()

    expect(screen.getByText('staff@example.test')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Invite employee' }))
    await user.type(screen.getByLabelText('Email'), 'manager@example.test')
    await user.selectOptions(screen.getByLabelText('Role'), 'MANAGER')
    await user.click(screen.getByRole('button', { name: 'Send invitation' }))

    expect(invite).toHaveBeenCalledWith(
      { email: 'manager@example.test', role: 'MANAGER' },
      expect.objectContaining({ onSuccess: expect.any(Function) }),
    )
    expect(screen.queryByRole('heading', { name: 'Send an employee invitation' })).toBeNull()
  })

  it('requires confirmation before revoking an invitation', async () => {
    const user = userEvent.setup()
    renderPage()

    await user.click(screen.getByRole('button', { name: 'Revoke invitation' }))
    expect(
      screen.getByText('Revoke the invitation sent to staff@example.test?'),
    ).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Confirm' }))
    expect(revoke).toHaveBeenCalledWith('orginv_test', expect.any(Object))
  })
})
