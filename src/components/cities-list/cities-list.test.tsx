import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import CitiesList from './cities-list';
import { City } from '../../types/types';

const mockCities = [
    { name: 'Paris' },
    { name: 'Cologne' },
    { name: 'Brussels' },
    
] as City[]

afterEach(cleanup)

const mockFunction = () => { }

describe('CitiesList component', () => {
    it('Must render a list of all cities', () => {
        render(
            <CitiesList
                cities={mockCities}
                changeCurrentCity={mockFunction}
            />
        )

        const list = screen.getByRole('list')
        expect(list).toBeInTheDocument()
        expect(list).toHaveClass('locations__list', 'tabs__list')

        expect(screen.getAllByRole('listitem')).toHaveLength(mockCities.length)
        expect(screen.getByText('Paris')).toBeInTheDocument()
        expect(screen.getByText('Cologne')).toBeInTheDocument()
        expect(screen.getByText('Brussels')).toBeInTheDocument()
    })

    it('Must render an empty list when cities array is empty', () => {
        render(
            <CitiesList
                cities={[]}
                changeCurrentCity={mockFunction}
            />
        )
        
        expect(screen.getByRole('list')).toBeInTheDocument()
        expect(screen.queryAllByRole('listitem')).toHaveLength(0)
    })
})