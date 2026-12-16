import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import ReviewForm from './review-form';
import { apiAxios } from '../../store/store';

afterEach(() => {
    cleanup()
    vi.clearAllMocks()
})

vi.mock('../../store/store', () => ({
    apiAxios: {
        post: vi.fn(),
    },
}))

const renderForm = (onSuccess = vi.fn(), offerId = 'offer-1') =>
    render(
        <MemoryRouter initialEntries={[`/offer/${offerId}`]}>
            <Routes>
                <Route path="/offer/:offerId" element={<ReviewForm onSuccess={onSuccess} />} />
            </Routes>
        </MemoryRouter>
    )

const selectRating = (value: number) => {
    fireEvent.click(document.getElementById(`${value}-stars`)!)
}

const fillValidForm = () => {
    selectRating(5)
    fireEvent.change(screen.getByPlaceholderText(/tell how was your stay/i), {
        target: { value: 'a'.repeat(60) },
    })
}

describe('ReviewForm component', () => {
    it('Must render form with rating inputs, textarea and submit button', () => {
        renderForm()

        expect(screen.getByText('Your review')).toBeInTheDocument()
        expect(screen.getByPlaceholderText(/tell how was your stay/i)).toBeInTheDocument()
        expect(screen.getByRole('button', { name: /submit/i })).toBeInTheDocument()
        expect(screen.getAllByRole('radio')).toHaveLength(5)
    })

    it('Must disable submit button when form is invalid', () => {
        renderForm()

        expect(screen.getByRole('button', { name: /submit/i })).toBeDisabled()
    })

    it('Must keep submit disabled when only rating is selected', () => {
        renderForm()

        selectRating(5)

        expect(screen.getByRole('button', { name: /submit/i })).toBeDisabled()
    })

    it('Must keep submit disabled when review is shorter than 50 characters', () => {
        renderForm()

        selectRating(5)
        fireEvent.change(screen.getByPlaceholderText(/tell how was your stay/i), {
            target: { value: 'short review' },
        })

        expect(screen.getByRole('button', { name: /submit/i })).toBeDisabled()
    })

    it('Must enable submit button when rating and valid review are provided', () => {
        renderForm()
        fillValidForm()

        expect(screen.getByRole('button', { name: /submit/i })).toBeEnabled()
    })

    it('Must send POST request with rating and trimmed comment on submit', async () => {
        const postMock = vi.mocked(apiAxios.post).mockResolvedValueOnce({ data: {} } as any)
        renderForm()
        fillValidForm()

        fireEvent.click(screen.getByRole('button', { name: /submit/i }))

        await waitFor(() => {
            expect(postMock).toHaveBeenCalledWith('/comments/offer-1', {
                rating: 5,
                comment: 'a'.repeat(60),
            })
        })
    })

    it('Must call onSuccess and reset form after successful submit', async () => {
        vi.mocked(apiAxios.post).mockResolvedValueOnce({ data: {} } as any)
        const onSuccess = vi.fn()
        renderForm(onSuccess)
        fillValidForm()

        fireEvent.click(screen.getByRole('button', { name: /submit/i }))

        await waitFor(() => {
            expect(onSuccess).toHaveBeenCalled()
        })
        expect(screen.getByPlaceholderText(/tell how was your stay/i)).toHaveValue('')
        expect(screen.getByRole('button', { name: /submit/i })).toBeDisabled()
    })

    it('Must not call onSuccess when request fails', async () => {
        vi.mocked(apiAxios.post).mockRejectedValueOnce(new Error('Network error'))
        const onSuccess = vi.fn()
        renderForm(onSuccess)
        fillValidForm()

        fireEvent.click(screen.getByRole('button', { name: /submit/i }))

        await waitFor(() => {
            expect(apiAxios.post).toHaveBeenCalled()
        })
        expect(onSuccess).not.toHaveBeenCalled()
    })

    it('Must disable fields while submitting', async () => {
        let resolvePost: (value: any) => void
        vi.mocked(apiAxios.post).mockReturnValueOnce(
            new Promise((resolve) => { resolvePost = resolve }) as any
        )
        renderForm()
        fillValidForm()

        fireEvent.click(screen.getByRole('button', { name: /submit/i }))

        await waitFor(() => {
            expect(screen.getByRole('button', { name: /submit/i })).toBeDisabled()
        })
        expect(screen.getByPlaceholderText(/tell how was your stay/i)).toBeDisabled()

        resolvePost!({ data: {} })
    })
})