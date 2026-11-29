import React from "react";
import styled from "styled-components";
import { Bio, socialLinks } from "../../data/constants";
import SocialIcon from "../SocialIcon";

const FooterContainer = styled.div`
  width: 100%;
  padding: 2rem 0;
  display: flex;
  justify-content: center;
  z-index: 10;
  position: relative;
`;
const FooterWrapper = styled.div`
  width: 100%;
  max-width: 1200px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  align-items: center;
  padding: 1rem;
  color: ${({ theme }) => theme.text_primary};
`;
const Logo = styled.div`
  font-weight: 600;
  font-size: 20px;
  color: ${({ theme }) => theme.primary};
`;
const Nav = styled.ul`
  width: 100%;
  max-width: 800px;
  margin-top: 0.5rem;
  display: flex;
  flex-direction: row;
  gap: 2rem;
  justify-content: center;
  @media (max-width: 768px) {
    flex-wrap: wrap;
    gap: 1rem;
    justify-content: center;
    text-align: center;
    font-size: 12px;
  }
`;
const NavLink = styled.a`
  color: ${({ theme }) => theme.text_primary};
  text-decoration: none;
  font-size: 1.2rem;
  transition: color 0.2s ease-in-out;
  &:hover {
    color: ${({ theme }) => theme.primary};
  }
  @media (max-width: 768px) {
    font-size: 1rem;
  }
`;
const SocialMediaIcons = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 1.5rem;
  max-width: 560px;
  margin-top: 1rem;
`;
const SocialMediaIcon = styled.a`
  position: relative;
  display: inline-block;
  margin: 0;
  font-size: 1.5rem;
  color: ${({ theme }) => theme.text_primary};
  transition: color 0.2s ease-in-out;

  &:hover .social-tooltip,
  &:focus-visible .social-tooltip {
    opacity: 1;
    visibility: visible;
    transform: translate(-50%, 0);
  }

  &:hover {
    color: ${({ theme }) => theme.primary};
  }
`;
const SocialTooltip = styled.span`
  position: absolute;
  z-index: 2;
  bottom: calc(100% + 10px);
  left: 50%;
  padding: 6px 10px;
  border-radius: 6px;
  background: ${({ theme }) => theme.card};
  color: ${({ theme }) => theme.text_primary};
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25);
  font-size: 0.8rem;
  font-weight: 500;
  line-height: 1.2;
  white-space: nowrap;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transform: translate(-50%, 4px);
  transition: opacity 160ms ease, transform 160ms ease, visibility 160ms ease;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;
const Copyright = styled.p`
  margin-top: 1.5rem;
  font-size: 0.9rem;
  color: ${({ theme }) => theme.soft2};
  text-align: center;
`;

const Footer = () => {
  return (
    <FooterContainer>
      <FooterWrapper>
        <Logo>Chiru Chaitanya</Logo>
        <Nav>
          <NavLink href="#About">About</NavLink>
          <NavLink href="#Skills">Skills</NavLink>
          {/*<NavLink href="#Experience">Experience</NavLink>*/}
          <NavLink href="#Projects">Projects</NavLink>
          <NavLink href="#Freelance">Freelance</NavLink>
          <NavLink href="#Certificates">Certificates</NavLink>
          <NavLink href="#Education">Education</NavLink>
        </Nav>
        <SocialMediaIcons>
          {socialLinks.map(({ platform, href }) => (
            <SocialMediaIcon
              key={platform}
              href={href}
              aria-label={`${Bio.name} on ${platform}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <SocialIcon $platform={platform} />
              <SocialTooltip className="social-tooltip" role="tooltip">
                {platform}
              </SocialTooltip>
            </SocialMediaIcon>
          ))}
        </SocialMediaIcons>
        <Copyright>&copy; {new Date().getFullYear()} Chiru Chaitanya. All rights reserved.</Copyright>
      </FooterWrapper>
    </FooterContainer>
  );
};

export default Footer;
