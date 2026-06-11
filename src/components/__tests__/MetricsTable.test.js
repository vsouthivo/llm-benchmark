import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import MetricsTable from '../MetricsTable.vue'

beforeEach(() => { setActivePinia(createPinia()) })

const rows = [
  {
    id: 'a', name: 'Model A', tier: 'base', tags: [],
    metrics: {
      precision: 0.90, recall: 0.80, f1: 0.85,
      eot_days_accuracy: 0.70, ref_no_accuracy: 0.90,
      date_accuracy: 0.80, doc_classification_accuracy: 0.75
    }
  },
  {
    id: 'b', name: 'Model B', tier: 'fine-tuned', tags: [],
    metrics: {
      precision: 0.60, recall: 0.50, f1: 0.55,
      eot_days_accuracy: 0.40, ref_no_accuracy: 0.60,
      date_accuracy: 0.50, doc_classification_accuracy: 0.45
    }
  }
]

test('best score cell has class "best"', () => {
  const wrapper = mount(MetricsTable, { props: { rows } })
  const cells = wrapper.findAll('[data-metric="precision"]')
  expect(cells[0].classes()).toContain('best')
  expect(cells[1].classes()).not.toContain('best')
})

test('worst score cell has class "worst"', () => {
  const wrapper = mount(MetricsTable, { props: { rows } })
  const cells = wrapper.findAll('[data-metric="precision"]')
  expect(cells[0].classes()).not.toContain('worst')
  expect(cells[1].classes()).toContain('worst')
})
