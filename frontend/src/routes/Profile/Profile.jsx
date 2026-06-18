import React, { useState, useEffect } from 'react';
import { Outlet, useLocation, useParams } from "react-router-dom";
import axios from 'axios';
import AuthorInfo from "../../components/AuthorInfo";
import ContainerRow from "../../components/ContainerRow";
import NavItem from "../../components/NavItem";

const getProfile = async (username) => {
  const token = localStorage.getItem('jwtToken');
  const config = token ? { headers: { Authorization: `Token ${token}` } } : {};
  const response = await axios.get(`/api/profiles/${username}`, config);
  return response.data;
};

function Profile() {
  const { state } = useLocation();
  const { username } = useParams();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!username) return;
    setLoading(true);
    setError(null);
    getProfile(username)
      .then(({ profile: fetchedProfile }) => {
        setProfile(fetchedProfile);
      })
      .catch((err) => {
        setError(err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [username]);

  if (loading) {
    return (
      <div className="profile-page">
        <div className="user-info">
          <ContainerRow>
            <p className="text-center">Loading profile...</p>
          </ContainerRow>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="profile-page">
        <div className="user-info">
          <ContainerRow>
            <p className="text-center text-danger">Failed to load profile.</p>
          </ContainerRow>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="user-info">
        <ContainerRow>
          <AuthorInfo profile={profile} />
        </ContainerRow>
      </div>

      <ContainerRow>
        <div className="col-xs-12 col-md-10 offset-md-1">
          <div className="articles-toggle">
            <ul className="nav nav-pills outline-active">
              <NavItem text="My Articles" url={`/@${username}`} state={state} />
              <NavItem text="Favorited Articles" url={`/@${username}/favorites`} state={state} />
              <NavItem text="About Me" url={`/@${username}/about`} state={state} />
            </ul>
          </div>
          <Outlet context={{ profile }} />
        </div>
      </ContainerRow>
    </div>
  );
}

export default Profile;
