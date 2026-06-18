import React from 'react';

const ProfileAboutMe = ({ profile }) => {
  const bioContent = profile?.bio ?? '';
  const isBioEmpty = !bioContent.trim();

  return (
    <div className="col-md-12">
      <div className="about-me-section py-4">
        {!isBioEmpty ? (
          <p className="bio-text" style={{ whiteSpace: 'pre-line', lineHeight: '1.6', fontSize: '1.1rem' }}>
            {bioContent}
          </p>
        ) : (
          <div className="text-center text-muted py-5">
            <p>This user has not shared any about me information yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfileAboutMe;
