import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SearchBar from '@/components/common/SearchBar.vue'

describe('SearchBar Component', () => {
  it('renders input with correct placeholder', () => {
    const wrapper = mount(SearchBar, {
      props: {
        placeholder: 'Cari proyek...'
      }
    })
    const input = wrapper.find('input')
    expect(input.attributes('placeholder')).toBe('Cari proyek...')
    expect(input.attributes('aria-label')).toBe('Cari proyek...')
  })

  it('emits update:modelValue when typing into input', async () => {
    const wrapper = mount(SearchBar, {
      props: {
        modelValue: ''
      }
    })
    const input = wrapper.find('input')
    await input.setValue('Laravel')
    expect(wrapper.emitted('update:modelValue')).toBeTruthy()
    expect(wrapper.emitted('update:modelValue')[0]).toEqual(['Laravel'])
  })

  it('hides clear button when modelValue is empty and shows/emits clear when filled', async () => {
    const wrapper = mount(SearchBar, {
      props: {
        modelValue: ''
      }
    })
    expect(wrapper.find('button').exists()).toBe(false)

    await wrapper.setProps({ modelValue: 'WattCare' })
    const clearBtn = wrapper.find('button')
    expect(clearBtn.exists()).toBe(true)

    await clearBtn.trigger('click')
    expect(wrapper.emitted('update:modelValue')[0]).toEqual([''])
    expect(wrapper.emitted('clear')).toBeTruthy()
  })
})
