import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { Spinner } from './spinner';

describe('Spinner component', () => {
  it('should render spinner wrapper with inner spinner element', () => {
    const { container } = render(<Spinner />);
    const wrapper = container.querySelector('.spinner-wrapper');
    const spinner = wrapper?.querySelector('.spinner');

    expect(wrapper).toBeInTheDocument();
    expect(spinner).toBeInTheDocument();

  });
});
