import { Link } from "react-router-dom"
import { AppPaths } from "../../app/app"
import { AuthorizationStatus } from "../../const"
import { useDispatch, useSelector } from "react-redux"
import { AppDispatch } from "../../store/store"
import { changeAuthStatus, setUserData } from "../../store/user-process/user-reducer"
import { getAuthorizationStatus, getFavoriteOffers, getUser } from "../../store/selectors"

const Header = () => {
    const dispatch = useDispatch<AppDispatch>()

    const authStatus = useSelector(getAuthorizationStatus)
    const user = useSelector(getUser)
    const favoritesCount = useSelector(getFavoriteOffers).length

    const handleSignOut = () => {
        localStorage.removeItem('six-cities-token')

        dispatch(changeAuthStatus(AuthorizationStatus.NoAuth))
        dispatch(setUserData(undefined))
    }

    return (
        <header className="header">
            <div className="container">
                <div className="header__wrapper">
                    <div className="header__left">
                        <Link to={AppPaths.Main} className="header__logo-link">
                            <img
                                className="header__logo"
                                src="img/logo.svg"
                                alt="6 cities logo"
                                width="81"
                                height="41"
                            />
                        </Link>
                    </div>
                    <nav className="header__nav">
                        <ul className="header__nav-list">
                            {
                                authStatus === AuthorizationStatus.Auth ?
                                    <>
                                        <li className="header__nav-item user">
                                            <Link to={AppPaths.Favorites} className="header__nav-link header__nav-link--profile">
                                                <div className="header__avatar-wrapper user__avatar-wrapper">
                                                </div>
                                                <span className="header__user-name user__name">{user?.email}</span>
                                                <span className="header__favorite-count">{favoritesCount}</span>
                                            </Link>
                                        </li>
                                        <li className="header__nav-item">
                                            <a className="header__nav-link">
                                                <span
                                                    className="header__signout "
                                                    onClick={handleSignOut}
                                                >
                                                    Sign out
                                                </span>
                                            </a>
                                        </li>
                                    </>
                                    :
                                    <li className="header__nav-item">
                                        <Link className="header__nav-link" to={AppPaths.Login}>
                                            <span className="header__signout">Sign in</span>
                                        </Link>
                                    </li>
                            }
                        </ul>
                    </nav>
                </div>
            </div>
        </header>
    )
}

export default Header