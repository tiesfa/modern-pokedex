import { describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import App from '../../src/App.vue';
import NavBlock from '../../src/components/NavBlock.vue';

const pokemonIds = [1, 2, 24, 25, 26];

describe('Pokédex selection state', () => {
  it('keeps the displayed Pokémon and list highlight in sync through navigation and search', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url) => {
      if (url.includes('/pokemon?')) {
        return {
          json: async () => ({
            results: pokemonIds.map((id) => ({
              name: `pokemon-${id}`,
              url: `https://pokeapi.co/api/v2/pokemon/${id}/`,
            })),
          }),
        };
      }

      if (url.endsWith('/pokemon/pikachu')) {
        return {
          ok: true,
          json: async () => ({ id: 25 }),
        };
      }

      throw new Error(`Unexpected request: ${url}`);
    }));

    const wrapper = mount(App, {
      global: {
        stubs: {
          DisplayBlock: {
            props: ['id'],
            template: '<div data-testid="displayed-pokemon">{{ id }}</div>',
          },
          InfoBlock: true,
          SelectorBlock: true,
        },
      },
    });
    await flushPromises();

    const nav = wrapper.findComponent(NavBlock);
    const listItem = (id) => wrapper.findAll('li button').find((button) =>
      button.text().startsWith(`#${String(id).padStart(3, '0')}`),
    );
    const scrollOnSelection = (id) => {
      const scrollIntoView = vi.fn();
      listItem(id).element.scrollIntoView = scrollIntoView;
      return scrollIntoView;
    };
    const expectSelected = (id) => {
      expect(wrapper.get('[data-testid="displayed-pokemon"]').text()).toBe(String(id));
      expect(listItem(id).classes()).toContain('text-accent-candyRed');
    };

    expectSelected(1);

    const scrollTo2 = scrollOnSelection(2);
    await nav.findAll('button')[2].trigger('click');
    await flushPromises();
    expectSelected(2);
    expect(scrollTo2).toHaveBeenCalledWith({ block: 'nearest' });

    const scrollTo25 = scrollOnSelection(25);
    await nav.find('input').setValue('pikachu');
    await nav.find('input').trigger('keyup.enter');
    await flushPromises();
    expectSelected(25);
    expect(scrollTo25).toHaveBeenCalledWith({ block: 'nearest' });

    const scrollTo24 = scrollOnSelection(24);
    await nav.findAll('button')[1].trigger('click');
    await flushPromises();
    expectSelected(24);
    expect(scrollTo24).toHaveBeenCalledWith({ block: 'nearest' });
  });
});
