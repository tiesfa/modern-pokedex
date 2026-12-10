import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import SelectorBlock from '../../src/components/SelectorBlock.vue';

describe('SelectorBlock', () => {
  it('emits the selected generation settings', async () => {
    const wrapper = mount(SelectorBlock);
    wrapper.vm.selectedGen = {
      id: 3,
      name: 'Generation 3',
      offset: 251,
      limit: 135,
    };
    await nextTick();
    await wrapper.find('select').trigger('change');

    expect(wrapper.emitted('change-generation')).toHaveLength(1);
    expect(wrapper.emitted('change-generation')[0][0]).toEqual({
      id: 3,
      name: 'Generation 3',
      offset: 251,
      limit: 135,
    });
  });
});
