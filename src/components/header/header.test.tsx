import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter } from 'react-router-dom';
import Header from './header';
import { AuthorizationStatus } from '../../const';
import { AppPaths } from '../../app/app';
import * as userReducer from '../../store/user-process/user-reducer';
import { makeFakeStore } from '../../utils/mocks';

afterEach(cleanup)

const createStore = (state: ReturnType<typeof makeFakeStore>) =>
    configureStore({
        reducer: (s = state) => s,
    })

const renderHeader = (state: ReturnType<typeof makeFakeStore>) =>
    render(
        <Provider store={createStore(state)}>
            <MemoryRouter>
                <Header />
            </MemoryRouter>
        </Provider>
    )

describe('Header component', () => {
    it('Must render logo link to main page', () => {
        renderHeader(makeFakeStore())

        const logoLink = screen.getByRole('link', { name: /6 cities logo/i })
        expect(logoLink).toBeInTheDocument()
        expect(logoLink).toHaveAttribute('href', AppPaths.Main)
    })

    it('Must render Sign in link when user is not authorized', () => {
        renderHeader(makeFakeStore())

        const signInLink = screen.getByRole('link', { name: /sign in/i })
        expect(signInLink).toBeInTheDocument()
        expect(signInLink).toHaveAttribute('href', AppPaths.Login)
    })

    it('Must not render user email and sign out when user is not authorized', () => {
        renderHeader(makeFakeStore())

        expect(screen.queryByText(/sign out/i)).not.toBeInTheDocument()
        expect(screen.queryByText('test@example.com')).not.toBeInTheDocument()
    })

    it('Must render user email, favorites count and sign out when authorized', () => {
        renderHeader(
            makeFakeStore({
                userInfo: {
                    authorizationStatus: AuthorizationStatus.Auth,
                    user: { email: 'test@example.com' } as any,
                },
            })
        )

        expect(screen.getByText('test@example.com')).toBeInTheDocument()
        expect(screen.getByText('Sign out')).toBeInTheDocument()
        expect(screen.getByRole('link', { name: /test@example\.com/i })).toHaveAttribute(
            'href',
            AppPaths.Favorites
        )
    })

    it('Must remove token and dispatch logout actions on Sign out click', () => {
        const removeItemSpy = vi.spyOn(Storage.prototype, 'removeItem')
        const changeAuthStatusSpy = vi.spyOn(userReducer, 'changeAuthStatus')
        const setUserDataSpy = vi.spyOn(userReducer, 'setUserData')

        renderHeader(
            makeFakeStore({
                userInfo: {
                    authorizationStatus: AuthorizationStatus.Auth,
                    user: { email: 'test@example.com' } as any,
                },
            })
        )

        fireEvent.click(screen.getByText('Sign out'))

        expect(removeItemSpy).toHaveBeenCalledWith('six-cities-token')
        expect(changeAuthStatusSpy).toHaveBeenCalledWith(AuthorizationStatus.NoAuth)
        expect(setUserDataSpy).toHaveBeenCalledWith(undefined)

        removeItemSpy.mockRestore()
        changeAuthStatusSpy.mockRestore()
        setUserDataSpy.mockRestore()
    })

    it('Must render favorites count from store', () => {
        renderHeader(
            makeFakeStore({
                userInfo: {
                    authorizationStatus: AuthorizationStatus.Auth,
                    user: { email: 'test@example.com' } as any,
                },
                offers: {
                    ...makeFakeStore().offers,
                    favoriteOffers: [{ id: '1' } as any, { id: '2' } as any],
                },
            })
        )

        expect(screen.getByText('2')).toBeInTheDocument()
    })
})