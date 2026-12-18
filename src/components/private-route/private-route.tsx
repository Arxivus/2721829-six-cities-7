import { Navigate } from 'react-router-dom';
import { AppPaths } from '../../app/app';
import { useSelector } from 'react-redux';
import { AuthorizationStatus, } from '../../const';
import { getAuthorizationStatus } from '../../store/selectors/selectors';

type PrivateProps = {
    children: JSX.Element;
}

const PrivateRoute = (props: PrivateProps) => {
  const authStatus = useSelector(getAuthorizationStatus);

  if (authStatus === AuthorizationStatus.Auth) {
    return props.children;

  } else {
    return <Navigate to={AppPaths.Login} />;
  }
};

export default PrivateRoute;
