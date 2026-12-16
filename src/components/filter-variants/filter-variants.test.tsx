import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import { FilterVariants } from './filter-variants';

const variants = [
    'Popular',
    'Price: low to high',
]

afterEach(cleanup)

const mockFunction = () => { }

describe('FilterVariants component', () => {
    it('Must render the closed filter form with default text', () => {
        render(
            <FilterVariants
                variants={variants}
                filterBy={mockFunction} />
        )

        expect(screen.getByText('Popular', { selector: 'span' })).toBeInTheDocument()
        expect(screen.queryByRole('list')).not.toBeInTheDocument()
    })

    it('Must render without errors when variants array is empty', () => {
        render(
            <FilterVariants
                variants={[]}
                filterBy={mockFunction}
            />
        )

        expect(screen.queryByRole('list')).not.toBeInTheDocument()
    })

    it('Must open options list on click on sorting type', () => {
        render(
            <FilterVariants
                variants={variants}
                filterBy={mockFunction}
            />
        )

        fireEvent.click(screen.getByText('Popular', { selector: 'span' }))

        expect(screen.getByRole('list')).toBeInTheDocument()
        expect(screen.getByText('Price: low to high', { selector: 'li' })).toBeInTheDocument()
    })

    it('Must close options list on second click on sorting type', () => {
        render(
            <FilterVariants
                variants={variants}
                filterBy={mockFunction}
            />
        )

        fireEvent.click(screen.getByText('Popular', { selector: 'span' }))
        fireEvent.click(screen.getByText('Popular', { selector: 'span' }))

        expect(screen.queryByRole('list')).not.toBeInTheDocument()
    })

    it('Must call filterBy with selected variant on option click', () => {
        const filterBy = vi.fn()
        render(
            <FilterVariants
                variants={variants}
                filterBy={filterBy}
            />
        )

        fireEvent.click(screen.getByText('Popular', { selector: 'span' }))
        fireEvent.click(screen.getByText('Price: low to high', { selector: 'li' }))

        expect(filterBy).toHaveBeenCalledWith('Price: low to high')
    })

    it('Must update current variant and close list after option click', () => {
        render(
            <FilterVariants
                variants={variants}
                filterBy={mockFunction}
            />
        )

        fireEvent.click(screen.getByText('Popular', { selector: 'span' }))
        fireEvent.click(screen.getByText('Price: low to high', { selector: 'li' }))

        expect(screen.getByText('Price: low to high', { selector: 'span' })).toBeInTheDocument()
        expect(screen.queryByRole('list')).not.toBeInTheDocument()
    })

    it('Must mark selected option as active', () => {
        render(
            <FilterVariants
                variants={variants}
                filterBy={mockFunction}
            />
        )

        fireEvent.click(screen.getByText('Popular', { selector: 'span' }))
        const activeOption = screen.getByText('Popular', { selector: 'li' })

        expect(activeOption).toHaveClass('places__option--active')
    })
})