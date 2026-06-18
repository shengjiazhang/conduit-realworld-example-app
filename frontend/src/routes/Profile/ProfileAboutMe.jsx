import React from 'react';

const ProfileAboutMe = ({ profile }) => {
  const trimmedBio = profile?.bio?.trim() || '';

  return (
    <div className="col-md-12">
      <div className="py-3">
        {trimmedBio ? (
          <p className="text-break" style={{ whiteSpace: 'pre-wrap', lineHeight: 1.7 }}>
            {trimmedBio}
          </p>
        ) : (
          <p className="text-muted">
            This user hasn't written a bio yet.
          </p>
        )}
      </div>
    </div>
  );
};

export default ProfileAboutMe;
