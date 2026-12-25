import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, expect, it } from 'vitest'
import i18n from '@/i18n'
import { marketingProducts } from '../mocks/marketing-products.mock'
import { MarketingPlannerPage } from '../pages/marketing-planner-page'
import { loadMarketingPlans } from '../services/mock-marketing-planner.service'

function renderPlanner(path = '/businesses/demo/marketing-planner') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <MarketingPlannerPage businessId="demo" />
    </MemoryRouter>,
  )
}

async function chooseOption(
  user: ReturnType<typeof userEvent.setup>,
  label: string,
  option: string,
) {
  await user.click(screen.getByRole('combobox', { name: label }))
  await user.click(await screen.findByRole('option', { name: option }))
}

beforeEach(async () => {
  window.HTMLElement.prototype.hasPointerCapture = () => false
  window.HTMLElement.prototype.setPointerCapture = () => undefined
  window.HTMLElement.prototype.releasePointerCapture = () => undefined
  window.HTMLElement.prototype.scrollIntoView = () => undefined
  window.localStorage.clear()
  await i18n.changeLanguage('en')
})

afterEach(async () => {
  await i18n.changeLanguage('my')
})

it('shows dashboard totals derived from plans and supports English and Myanmar', async () => {
  const user = userEvent.setup()
  renderPlanner()

  expect(await screen.findByRole('heading', { name: 'AI Marketing Planner' })).toBeVisible()
  expect(screen.getByText('Plan your marketing activities with AI.')).toBeVisible()
  expect(screen.getByText('Saved Plans')).toBeVisible()
  expect(screen.getByText('4')).toBeVisible()
  expect(screen.getByText('Draft Plans')).toBeVisible()
  expect(screen.getByText('2')).toBeVisible()
  expect(screen.getByText('Scheduled Content')).toBeVisible()
  expect(screen.getByText('12')).toBeVisible()

  const sample = screen.getByRole('article', { name: /Cotton T-shirt/ })
  expect(within(sample).getByText('Scheduled')).toBeVisible()
  expect(within(sample).getByText('TikTok and Facebook')).toBeVisible()
  expect(within(sample).getByRole('button', { name: 'View' })).toBeEnabled()
  expect(within(sample).getByRole('button', { name: 'Edit' })).toBeEnabled()

  await user.click(screen.getByRole('button', { name: /Draft Plans/ }))
  expect(screen.getAllByRole('article')).toHaveLength(2)
  await user.click(screen.getByRole('button', { name: /Saved Plans/ }))
  expect(screen.getAllByRole('article')).toHaveLength(4)

  await i18n.changeLanguage('my')
  expect(await screen.findByRole('heading', { name: 'AI စျေးကွက်စီမံသူ' })).toBeVisible()
  expect(screen.getByText('သိမ်းထားသော အစီအစဉ်များ')).toBeVisible()
})

it('keeps demo plans scoped to their business ID', () => {
  const demoPlans = loadMarketingPlans('demo')
  const otherPlans = loadMarketingPlans('another-business')

  expect(demoPlans.every((plan) => plan.businessId === 'demo')).toBe(true)
  expect(otherPlans.every((plan) => plan.businessId === 'another-business')).toBe(true)
  expect(window.localStorage.getItem('ordexa:demo:marketing-planner:v1:demo')).toBeNull()
  expect(
    window.localStorage.getItem('ordexa:demo:marketing-planner:v1:another-business'),
  ).toBeNull()
})

it('fills in new post guidance for older localStorage plans without changing their schedule data', () => {
  const businessId = 'legacy-guidance'
  const seedPlans = loadMarketingPlans(businessId)
  const legacyPlans = JSON.parse(JSON.stringify(seedPlans)) as Array<{
    id: string
    content: Array<Record<string, unknown>>
  }>
  const originalScheduledPost = seedPlans[0].content[0]
  for (const plan of legacyPlans) {
    for (const item of plan.content) {
      delete item.whyThisPost
      delete item.creationSteps
      delete item.suggestedStructure
      delete item.practicalTips
      delete item.callToAction
    }
  }
  window.localStorage.setItem(
    `ordexa:demo:marketing-planner:v1:${businessId}`,
    JSON.stringify(legacyPlans),
  )

  const loaded = loadMarketingPlans(businessId)
  const migratedPost = loaded[0].content[0]
  expect(migratedPost.creationSteps.length).toBeGreaterThan(0)
  expect(migratedPost.suggestedStructure.length).toBeGreaterThan(0)
  expect(migratedPost.practicalTips.length).toBeGreaterThan(0)
  expect(migratedPost.callToAction.en).not.toBe('')
  expect(migratedPost.id).toBe(originalScheduledPost.id)
  expect(migratedPost.status).toBe(originalScheduledPost.status)
  expect(migratedPost.scheduledAt).toBe(originalScheduledPost.scheduledAt)
  expect(migratedPost.caption).toEqual(originalScheduledPost.caption)
})

it('requires confirmation and deletes both scheduled and draft plans', async () => {
  const user = userEvent.setup()
  renderPlanner()

  const scheduledPlan = await screen.findByRole('article', { name: /Cotton T-shirt/ })
  await user.click(within(scheduledPlan).getByRole('button', { name: /Delete plan/ }))
  expect(await screen.findByRole('dialog', { name: 'Delete this marketing plan?' })).toBeVisible()
  await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Cancel' }))
  expect(screen.getByRole('article', { name: /Cotton T-shirt/ })).toBeVisible()

  await user.click(
    within(screen.getByRole('article', { name: /Cotton T-shirt/ })).getByRole('button', {
      name: /Delete plan/,
    }),
  )
  await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Delete' }))
  expect(screen.queryByRole('article', { name: /Cotton T-shirt/ })).not.toBeInTheDocument()
  expect(screen.getByText('3')).toBeVisible()
  expect(screen.getByText('5')).toBeVisible()

  const draftPlan = screen.getByRole('article', { name: /Canvas tote bag/ })
  await user.click(within(draftPlan).getByRole('button', { name: /Delete plan/ }))
  await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Delete' }))
  expect(screen.queryByRole('article', { name: /Canvas tote bag/ })).not.toBeInTheDocument()
  expect(screen.getByText('2')).toBeVisible()
})

it('clears all business demo data only after confirmation and keeps the dashboard empty after reload', async () => {
  const user = userEvent.setup()
  const { unmount } = renderPlanner()

  await user.click(await screen.findByRole('button', { name: 'Clear demo data' }))
  expect(
    await screen.findByRole('dialog', { name: 'Clear all marketing demo data?' }),
  ).toBeVisible()
  await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Cancel' }))
  expect(screen.getAllByRole('article')).toHaveLength(4)

  await user.click(screen.getByRole('button', { name: 'Clear demo data' }))
  await user.click(
    within(screen.getByRole('dialog')).getByRole('button', { name: 'Clear demo data' }),
  )
  expect(await screen.findByText('No marketing plans yet')).toBeVisible()
  expect(window.localStorage.getItem('ordexa:demo:marketing-planner:v1:demo')).toBe('[]')

  unmount()
  renderPlanner()
  expect(await screen.findByText('No marketing plans yet')).toBeVisible()
  expect(screen.getAllByText('0')).toHaveLength(3)
})

it('removes deleted scheduled content from storage and the calendar', async () => {
  const user = userEvent.setup()
  renderPlanner()

  const initial = loadMarketingPlans('demo')
  const deletedContentId = initial.find((plan) => plan.id === 'sample-cotton-tee')?.content[0].id
  const scheduledPlan = await screen.findByRole('article', { name: /Cotton T-shirt/ })
  await user.click(within(scheduledPlan).getByRole('button', { name: 'Edit' }))
  await user.click(screen.getByRole('button', { name: 'Delete content 1' }))
  await user.click(screen.getByRole('button', { name: 'Save changes' }))

  const saved = JSON.parse(
    window.localStorage.getItem('ordexa:demo:marketing-planner:v1:demo') ?? '[]',
  ) as { content: { id: string; status: string }[] }[]
  expect(
    saved.flatMap((plan) => plan.content).filter((item) => item.status === 'scheduled'),
  ).toHaveLength(11)
  expect(saved.flatMap((plan) => plan.content).some((item) => item.id === deletedContentId)).toBe(
    false,
  )

  await user.click(screen.getByRole('button', { name: 'Open calendar' }))
  await user.click(await screen.findByRole('button', { name: 'Month' }))
  expect(screen.getAllByRole('article')).toHaveLength(11)
})

it('regenerates strategy and content intentionally without restoring deleted item count', async () => {
  const user = userEvent.setup()
  renderPlanner()

  await user.click(await screen.findByRole('button', { name: 'Create New Marketing Plan' }))
  await chooseOption(user, 'Product', marketingProducts[4].name.en)
  await chooseOption(user, 'Marketing platform', 'Both platforms')
  await chooseOption(user, 'Campaign duration', '7 days')
  await user.click(screen.getByRole('button', { name: 'Generate Marketing Plan' }))

  const initialStrategy = (
    (await screen.findByLabelText('Marketing strategy')) as HTMLTextAreaElement
  ).value
  const initialIdea = screen.getByText('Show three ways to style Woven storage basket')
  await user.click(screen.getByRole('button', { name: 'Delete content 2' }))
  await user.click(screen.getByRole('button', { name: 'Delete content 2' }))
  expect(screen.getAllByRole('button', { name: /Edit content/ })).toHaveLength(5)

  await user.click(screen.getByRole('button', { name: 'Regenerate Content' }))
  expect(screen.getByLabelText('Marketing strategy')).toHaveValue(initialStrategy)
  expect(screen.getAllByText(/Woven storage basket/).length).toBeGreaterThan(0)
  expect(initialIdea).not.toBeInTheDocument()
  const contentRegeneratedIdea = screen.getByText(
    /Answer a common question about Woven storage basket/,
  )

  await user.click(screen.getByRole('button', { name: 'Regenerate Plan' }))
  expect(screen.getByLabelText('Marketing strategy')).not.toHaveValue(initialStrategy)
  expect(screen.getAllByRole('button', { name: /Edit content/ })).toHaveLength(5)
  expect(contentRegeneratedIdea).not.toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Save Plan' }))
  await user.click(await screen.findByRole('button', { name: 'Confirm schedule' }))

  const plans = JSON.parse(
    window.localStorage.getItem('ordexa:demo:marketing-planner:v1:demo') ?? '[]',
  ) as { id: string; status: string; content: { id: string; status: string }[] }[]
  const regeneratedPlan = plans.find((plan) => plan.id.startsWith('plan-'))
  expect(regeneratedPlan?.status).toBe('scheduled')
  expect(regeneratedPlan?.content).toHaveLength(5)
  expect(regeneratedPlan?.content.every((item) => item.status === 'scheduled')).toBe(true)
  await user.click(await screen.findByRole('button', { name: 'Month' }))
  expect(screen.getAllByRole('article')).toHaveLength(17)
})

it('generates a plan, saves it as a draft, and adds content to the calendar only after confirmation', async () => {
  const user = userEvent.setup()
  renderPlanner()

  await user.click(await screen.findByRole('button', { name: 'Create New Marketing Plan' }))
  await chooseOption(user, 'Product', marketingProducts[4].name.en)
  await chooseOption(user, 'Marketing platform', 'Both platforms')
  await chooseOption(user, 'Campaign duration', '7 days')
  await user.click(screen.getByRole('button', { name: 'Generate Marketing Plan' }))

  const idea = 'Show three ways to style Woven storage basket'
  expect(await screen.findByText(idea)).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Edit content 1' }))
  expect(screen.getByLabelText('Content idea 1')).toHaveValue(idea)
  await user.click(screen.getByRole('button', { name: 'Save Plan' }))
  expect(await screen.findByRole('button', { name: 'Confirm schedule' })).toBeVisible()

  await user.click(screen.getByRole('button', { name: 'Back to plans' }))
  await user.click(screen.getByRole('button', { name: /Scheduled Content/ }))
  await user.click(await screen.findByRole('button', { name: 'Month' }))
  await user.click(screen.getByRole('button', { name: 'Week' }))
  await user.click(screen.getByRole('button', { name: 'Month' }))
  expect(screen.queryByText(idea)).not.toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Back to plans' }))
  await user.click(screen.getByRole('button', { name: /Draft Plans/ }))
  const savedPlan = screen.getByRole('article', { name: /Woven storage basket/ })
  await user.click(within(savedPlan).getByRole('button', { name: 'Edit' }))
  await user.click(screen.getByRole('button', { name: 'Edit content 1' }))
  const firstIdea = screen.getByLabelText('Content idea 1')
  await user.clear(firstIdea)
  await user.type(firstIdea, 'Woven basket storage ideas')
  await user.click(screen.getByRole('button', { name: 'Save changes' }))
  await user.click(await screen.findByRole('button', { name: 'Confirm schedule' }))

  await user.click(await screen.findByRole('button', { name: 'Month' }))
  expect(await screen.findByText('Woven basket storage ideas')).toBeVisible()
  expect(screen.getAllByText('Scheduled').length).toBeGreaterThan(0)
})

it('keeps product validation when using the shared select controls', async () => {
  const user = userEvent.setup()
  renderPlanner()

  await user.click(await screen.findByRole('button', { name: 'Create New Marketing Plan' }))
  await user.click(screen.getByRole('button', { name: 'Generate Marketing Plan' }))

  expect(await screen.findByRole('alert')).toHaveTextContent('Choose a product.')
  expect(screen.getByRole('heading', { name: 'Create New Marketing Plan' })).toBeVisible()
})

it('opens plans read-only, switches to edit mode, and lets calendar items be edited, rescheduled, and marked posted', async () => {
  const user = userEvent.setup()
  renderPlanner()

  const plan = await screen.findByRole('article', { name: /Cotton T-shirt/ })
  await user.click(within(plan).getByRole('button', { name: 'View' }))
  expect(await screen.findByRole('button', { name: 'Edit plan' })).toBeVisible()
  expect(screen.getAllByText(/Show three ways to style Cotton T-shirt/).length).toBeGreaterThan(0)
  await user.click(screen.getByRole('button', { name: 'Edit plan' }))
  const strategy = screen.getByLabelText('Marketing strategy')
  expect(strategy).toBeEnabled()
  await user.clear(strategy)
  await user.type(strategy, 'Show practical product benefits with clear examples.')
  await user.click(screen.getByRole('button', { name: 'Save changes' }))
  await user.click(screen.getByRole('button', { name: 'Open calendar' }))
  await user.click(await screen.findByRole('button', { name: 'Month' }))

  const idea = (await screen.findAllByText(/Show three ways to style Cotton T-shirt/))[0]
  const item = idea.closest('article')
  if (!item) throw new Error('Expected a calendar content card')
  await user.click(within(item).getByRole('button', { name: 'View' }))
  expect(await screen.findByRole('dialog', { name: 'Content details' })).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Close' }))
  await user.click(within(item).getByRole('button', { name: 'Mark as Posted' }))
  expect((await within(item).findAllByText('Posted')).length).toBeGreaterThan(0)

  await user.click(within(item).getByRole('button', { name: 'Edit' }))
  const dateInput = await screen.findByLabelText('Suggested posting date and time')
  const nextDate = new Date()
  nextDate.setMonth(nextDate.getMonth() + 1)
  nextDate.setDate(10)
  const nextValue = `${nextDate.getFullYear()}-${String(nextDate.getMonth() + 1).padStart(2, '0')}-10T15:30`
  fireEvent.change(dateInput, { target: { value: nextValue } })
  await user.click(screen.getByRole('button', { name: 'Save changes' }))

  const stored = JSON.parse(
    window.localStorage.getItem('ordexa:demo:marketing-planner:v1:demo') ?? '[]',
  ) as { content: { scheduledAt: string; status: string }[] }[]
  expect(
    stored
      .flatMap((savedPlan) => savedPlan.content)
      .some((content) => content.scheduledAt === nextValue),
  ).toBe(true)
  expect(
    stored.flatMap((savedPlan) => savedPlan.content).some((content) => content.status === 'posted'),
  ).toBe(true)
})

it('shows generated content as compact guidance and saves a post edit on demand', async () => {
  const user = userEvent.setup()
  renderPlanner()

  const plan = screen.getByRole('article', { name: /Cotton T-shirt/ })
  await user.click(within(plan).getByRole('button', { name: 'View' }))
  expect(screen.getAllByText('Why this post?')).toHaveLength(7)
  expect(screen.getAllByText('How to create this content')).toHaveLength(7)
  expect(screen.getAllByText('Suggested shots or content structure')).toHaveLength(7)
  expect(screen.getAllByText('Practical tips')).toHaveLength(7)
  expect(
    screen.getByText(
      'A quick styling demonstration helps shoppers picture Cotton T-shirt in everyday use.',
    ),
  ).toBeVisible()
  expect(screen.queryByLabelText('Content idea 1')).not.toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Edit content 1' }))
  expect(screen.getByLabelText('Content idea 1')).toBeVisible()
  await user.clear(screen.getByLabelText('Caption 1'))
  await user.type(screen.getByLabelText('Caption 1'), 'A new caption for this post.')
  await user.clear(screen.getByLabelText('Suggested posting date and time 1'))
  await user.type(screen.getByLabelText('Suggested posting date and time 1'), '2030-06-08T11:30')
  await user.click(screen.getByRole('button', { name: 'Save content' }))

  const savedPlans = loadMarketingPlans('demo')
  const savedContent = savedPlans.find((plan) => plan.id === 'sample-cotton-tee')?.content[0]
  expect(savedContent?.caption.en).toBe('A new caption for this post.')
  expect(savedContent?.scheduledAt).toBe('2030-06-08T11:30')
})
