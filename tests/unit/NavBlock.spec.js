import { describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import NavBlock from '../../src/components/NavBlock.vue';

describe('NavBlock', () => {
  it('emits navigation changes while respecting the lower Pokémon ID bound', async () => {
    const wrapper = mount(NavBlock, {
      props: { currentId: 1 },
    });

    const previous = wrapper.findAll('button')[1];
    const next = wrapper.findAll('button')[2];

    expect(previous.element.disabled).toBe(true);
    await next.trigger('click');
    expect(wrapper.emitted('select')).toEqual([[2]]);
  });

  it('toggles shiny mode and emits the new state', async () => {
    const wrapper = mount(NavBlock);

    await wrapper.findAll('button')[3].trigger('click');

    expect(wrapper.emitted('toggle-shiny')).toEqual([[true]]);
    expect(wrapper.text()).toContain('SHINY');
  });

  it('searches by name and emits the returned Pokémon ID', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({ id: 25 }),
    }));
    const wrapper = mount(NavBlock);

    await wrapper.find('input').setValue('pikachu');
    await wrapper.find('input').trigger('keyup.enter');

    expect(fetch).toHaveBeenCalledWith(
      'https://pokeapi.co/api/v2/pokemon/pikachu',
    );
    expect(wrapper.emitted('search')).toEqual([[25]]);
  });

  it('shows an error state when a search returns not found', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false,
    }));
    vi.useFakeTimers();
    const wrapper = mount(NavBlock);

    await wrapper.find('input').setValue('missing');
    await wrapper.find('input').trigger('keyup.enter');

    expect(wrapper.find('input').attributes('placeholder')).toBe('Pokémon not found!');
    vi.useRealTimers();
  });
});
