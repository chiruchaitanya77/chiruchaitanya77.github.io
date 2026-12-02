import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BotAvatar } from "bot-avatars";
import {
  AutoAwesomeRounded,
  CloseRounded,
  SendRounded,
} from "@mui/icons-material";
import { AnimatePresence, motion } from "framer-motion";
import styled from "styled-components";
import {
  Bio,
  experiences,
  freelanceProjects,
  projects,
  skills,
} from "../data/constants";

const assistantEndpoint = import.meta.env.VITE_GEMINI_API_URL || "/api/portfolio-assistant";

const sectionInfo = {
  About: {
    label: "About",
    mood: "curious",
    actionMood: "waves hello",
    avatarState: "default",
    description: "Meet Chiru and get the quick version of his story.",
    transition: "You’re at the introduction. I can show you what Chiru builds and where to go next.",
    quickActions: ["What does Chiru do?", "Show me the projects"],
    action: { label: "Explore projects", target: "Projects" },
  },
  Skills: {
    label: "Skills",
    mood: "focused",
    actionMood: "analyzes the stack",
    avatarState: "working",
    description: "Explore the tools Chiru uses across frontend, backend, AI and delivery.",
    transition: "Now you’re in the skills section. Ask me about a stack or jump to a project that uses it.",
    quickActions: ["What is Chiru’s strongest stack?", "Which projects use AI?"],
    action: { label: "See experience", target: "Experience" },
  },
  Experience: {
    label: "Experience",
    mood: "thoughtful",
    actionMood: "reviews the timeline",
    avatarState: "working",
    description: "See how Chiru has applied software, SAP and AI in real work.",
    transition: "This is where the work history lives. I can summarize the roles or connect them to projects.",
    quickActions: ["Summarize the experience", "How can I hire Chiru?"],
    action: { label: "View projects", target: "Projects" },
  },
  Projects: {
    label: "Projects",
    mood: "excited",
    actionMood: "showcases builds",
    avatarState: "working",
    description: "Browse full-stack, computer vision and document intelligence projects.",
    transition: "You’re looking at the project work. Ask for a recommendation and I’ll pick a project for you.",
    quickActions: ["Recommend a project", "Show AI projects"],
    action: { label: "See freelance work", target: "Freelance" },
  },
  Freelance: {
    label: "Freelance",
    mood: "helpful",
    actionMood: "welcomes briefs",
    avatarState: "default",
    description: "See the websites and product experiences built for clients.",
    transition: "Here are the client-facing builds. I can explain what each one helps its users do.",
    quickActions: ["What can Chiru build for a client?", "Open contact"],
    action: { label: "Start a conversation", target: "Contact" },
  },
  Certificates: {
    label: "Certificates",
    mood: "proud",
    actionMood: "celebrates progress",
    avatarState: "default",
    description: "Review certifications across cloud, AI, security and development.",
    transition: "You’ve reached the learning milestones. I can summarize the areas Chiru has invested in.",
    quickActions: ["What has Chiru studied?", "Show me the skills"],
    action: { label: "Review skills", target: "Skills" },
  },
  Education: {
    label: "Education",
    mood: "reflective",
    actionMood: "takes a quiet pause",
    avatarState: "sleeping",
    description: "See the academic path behind the portfolio.",
    transition: "This section covers Chiru’s education and foundations. Want to see the practical work next?",
    quickActions: ["Tell me about the education", "Show me experience"],
    action: { label: "View experience", target: "Experience" },
  },
  Contact: {
    label: "Contact",
    mood: "ready",
    actionMood: "opens the conversation",
    avatarState: "working",
    description: "Have a project in mind? Send Chiru a message from this section.",
    transition: "You’re at the contact section. I can point you to the resume or help frame an enquiry.",
    quickActions: ["How do I contact Chiru?", "Open the resume"],
    action: { label: "Back to top", target: "About" },
  },
};

const avatarMotion = {
  default: {
    y: [0, -4, 0],
    rotate: [0, 1, -1, 0],
  },
  working: {
    y: [0, -9, 0],
    rotate: [0, 3, -3, 0],
  },
  sleeping: {
    y: [0, 2, 0],
    rotate: [0, -2, 2, 0],
  },
};

const portfolioContext = {
  name: Bio.name,
  roles: Bio.roles,
  description: Bio.description,
  resume: Bio.resume,
  github: Bio.github,
  linkedin: Bio.linkedin,
  experience: experiences.map(({ role, company, date, desc }) => ({ role, company, date, desc })),
  skills: skills.map(({ title, skills: items }) => ({
    title,
    skills: items.map(({ name }) => name),
  })),
  projects: projects.map(({ title, description, tags, category }) => ({
    title,
    description,
    tags,
    category,
  })),
  freelance: freelanceProjects.map(({ title, sector, description }) => ({
    title,
    sector,
    description,
  })),
};

const localReply = (question, currentSection) => {
  const normalized = question.toLowerCase();

  if (normalized.includes("resume") || normalized.includes("cv")) {
    return `You can open Chiru’s resume here: ${Bio.resume}`;
  }

  if (normalized.includes("contact") || normalized.includes("hire") || normalized.includes("email") || normalized.includes("reach")) {
    return "The quickest path is the Contact section at the bottom of the page. You can also connect through LinkedIn or GitHub from the footer.";
  }

  if (normalized.includes("skill") || normalized.includes("stack") || normalized.includes("technology")) {
    return "Chiru’s strongest working mix is Python/FastAPI on the backend with React on the frontend, plus PostgreSQL, AWS and Docker. He also works with computer vision, TensorFlow, PyTorch and document AI.";
  }

  if (normalized.includes("experience") || normalized.includes("work history") || normalized.includes("role")) {
    return experiences.map(({ role, company, date }) => `${role} at ${company} (${date})`).join(". ") + ".";
  }

  if (normalized.includes("freelance") || normalized.includes("client") || normalized.includes("website")) {
    return "For clients, Chiru builds focused web products such as casting portals, food-truck ordering experiences, construction enquiry flows and home-care websites. The Freelance section has examples.";
  }

  if (normalized.includes("ai") || normalized.includes("machine learning") || normalized.includes("computer vision") || normalized.includes("document")) {
    return "For AI work, start with PPE Compliance Detection, Object Detection and Tracking, or the AI-Powered Document Question-Answering System. They cover computer vision, model-backed workflows and retrieval-based document answers.";
  }

  if (normalized.includes("project") || normalized.includes("build") || normalized.includes("recommend")) {
    const project = currentSection === "Freelance" ? freelanceProjects[0] : projects[0];
    return `${project.title} is a good place to start. ${project.description}`;
  }

  if (normalized.includes("who") || normalized.includes("chiru") || normalized.includes("about") || normalized.includes("do")) {
    return `${Bio.name} is a ${Bio.roles[0].toLowerCase()} who builds full-stack products and AI-assisted workflows. ${Bio.description}`;
  }

  return `I can help you explore ${sectionInfo[currentSection].label.toLowerCase()}, projects, skills, experience, freelance work, the resume or contact details. Try one of the quick questions below.`;
};

const getReply = async (question, currentSection) => {
  const fallback = localReply(question, currentSection);

  if (!assistantEndpoint) {
    return fallback;
  }

  try {
    const response = await fetch(assistantEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: question,
        section: currentSection,
        portfolio: portfolioContext,
      }),
    });

    if (!response.ok) {
      throw new Error(`Assistant endpoint returned ${response.status}`);
    }

    const data = await response.json();
    return data.reply || fallback;
  } catch {
    return `${fallback}\n\nI’m using my built-in portfolio guide right now, so you can still explore everything without waiting for an AI service.`;
  }
};

const AssistantRoot = styled.div`
  position: fixed;
  right: 24px;
  bottom: 24px;
  z-index: 30;
  display: flex;
  align-items: flex-end;
  flex-direction: column;
  gap: 12px;
  pointer-events: none;

  @media (max-width: 640px) {
    right: 14px;
    bottom: 14px;
  }
`;

const Panel = styled(motion.section)`
  width: min(380px, calc(100vw - 28px));
  height: min(620px, calc(100vh - 110px));
  max-height: min(620px, calc(100vh - 110px));
  display: flex;
  flex-direction: column;
  overflow: hidden;
  pointer-events: auto;
  color: ${({ theme }) => theme.text_primary};
  background: ${({ theme }) => `${theme.card}f2`};
  border: 1px solid ${({ theme }) => `${theme.primary}66`};
  border-radius: 24px;
  box-shadow: 0 24px 70px rgba(0, 0, 0, 0.38), 0 0 36px ${({ theme }) => `${theme.primary}22`};
  backdrop-filter: blur(18px);
`;

const PanelHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 18px;
  background: linear-gradient(135deg, ${({ theme }) => `${theme.primary}44`}, transparent);
  border-bottom: 1px solid ${({ theme }) => `${theme.text_secondary}22`};
`;

const HeaderIdentity = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
`;

const MiniAvatar = styled(motion.div)`
  width: 42px;
  height: 42px;
  flex: 0 0 42px;
  padding: 2px;
  display: grid;
  place-items: center;
  border-radius: 14px;
  background: ${({ theme }) => theme.bgLight};
  border: 1px solid ${({ theme }) => `${theme.primary}66`};
`;

const HeaderTitle = styled.div`
  font-size: 14px;
  font-weight: 700;
`;

const HeaderStatus = styled.div`
  margin-top: 2px;
  color: ${({ theme }) => theme.text_secondary};
  font-size: 11px;
`;

const IconButton = styled.button`
  width: 32px;
  height: 32px;
  display: grid;
  place-items: center;
  color: ${({ theme }) => theme.text_secondary};
  background: transparent;
  border: 0;
  border-radius: 50%;
  cursor: pointer;

  &:hover {
    color: ${({ theme }) => theme.text_primary};
    background: ${({ theme }) => `${theme.primary}22`};
  }
`;

const SectionContext = styled(motion.div)`
  padding: 13px 18px 10px;
  background: ${({ theme }) => `${theme.primary}12`};
`;

const ContextTop = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  color: ${({ theme }) => theme.primary};
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
`;

const Mood = styled(motion.span)`
  color: ${({ theme }) => theme.text_secondary};
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0;
  text-transform: none;
`;

const ContextText = styled.p`
  margin-top: 4px;
  color: ${({ theme }) => theme.text_secondary};
  font-size: 12px;
  line-height: 1.5;
`;

const MessageList = styled.div`
  min-height: 0;
  flex: 1 1 auto;
  padding: 14px 16px 22px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const Message = styled(motion.div)`
  flex: 0 0 auto;
  align-self: ${({ $role }) => ($role === "user" ? "flex-end" : "flex-start")};
  max-width: 88%;
  white-space: pre-line;
  color: ${({ $role, theme }) => ($role === "user" ? theme.white : theme.text_primary)};
  background: ${({ $role, theme }) => ($role === "user" ? theme.primary : `${theme.bgLight}cc`)};
  border: 1px solid ${({ $role, theme }) => ($role === "user" ? `${theme.primary}aa` : `${theme.text_secondary}18`)};
  border-radius: ${({ $role }) => ($role === "user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px")};
  padding: 10px 12px;
  font-size: 12px;
  line-height: 1.55;
`;

const Typing = styled(Message)`
  display: flex;
  gap: 4px;
  padding: 12px 15px;

  span {
    width: 5px;
    height: 5px;
    display: block;
    border-radius: 50%;
    background: ${({ theme }) => theme.primary};
    animation: blink 1s infinite ease-in-out;
  }

  span:nth-child(2) { animation-delay: 120ms; }
  span:nth-child(3) { animation-delay: 240ms; }

  @keyframes blink {
    0%, 80%, 100% { opacity: 0.3; transform: translateY(0); }
    40% { opacity: 1; transform: translateY(-2px); }
  }
`;

const QuickActions = styled.div`
  flex: 0 0 auto;
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  padding: 0 16px 12px;
`;

const QuickAction = styled.button`
  padding: 7px 10px;
  color: ${({ theme }) => theme.primary};
  background: transparent;
  border: 1px solid ${({ theme }) => `${theme.primary}66`};
  border-radius: 999px;
  cursor: pointer;
  font: inherit;
  font-size: 11px;
  transition: background 160ms ease, transform 160ms ease;

  &:hover {
    background: ${({ theme }) => `${theme.primary}18`};
    transform: translateY(-1px);
  }
`;

const Composer = styled.form`
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px 12px;
  position: relative;
  z-index: 1;
  background: ${({ theme }) => `${theme.card}f2`};
  border-top: 1px solid ${({ theme }) => `${theme.text_secondary}22`};
`;

const Input = styled.input`
  min-width: 0;
  flex: 1;
  padding: 10px 12px;
  color: ${({ theme }) => theme.text_primary};
  background: ${({ theme }) => `${theme.bg}aa`};
  border: 1px solid ${({ theme }) => `${theme.text_secondary}33`};
  border-radius: 12px;
  outline: none;
  font: inherit;
  font-size: 12px;

  &:focus {
    border-color: ${({ theme }) => theme.primary};
  }

  &::placeholder {
    color: ${({ theme }) => `${theme.text_secondary}bb`};
  }
`;

const SendButton = styled.button`
  width: 38px;
  height: 38px;
  display: grid;
  place-items: center;
  color: ${({ theme }) => theme.white};
  background: ${({ theme }) => theme.primary};
  border: 0;
  border-radius: 12px;
  cursor: pointer;

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const Nudge = styled(motion.button)`
  max-width: 255px;
  padding: 10px 13px;
  pointer-events: auto;
  color: ${({ theme }) => theme.text_primary};
  text-align: left;
  background: ${({ theme }) => `${theme.card}f2`};
  border: 1px solid ${({ theme }) => `${theme.primary}55`};
  border-radius: 15px 15px 4px 15px;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.25);
  cursor: pointer;
  font: inherit;
  font-size: 12px;
  line-height: 1.45;
`;

const Launcher = styled(motion.button)`
  width: 76px;
  height: 76px;
  padding: 5px;
  pointer-events: auto;
  display: grid;
  place-items: center;
  position: relative;
  color: ${({ theme }) => theme.text_primary};
  background: ${({ theme }) => theme.bg};
  border: 1px solid ${({ theme }) => `${theme.primary}88`};
  border-radius: 50%;
  box-shadow: 0 8px 28px rgba(0, 0, 0, 0.28);
  cursor: pointer;
  transition: transform 180ms ease, box-shadow 180ms ease;

  &:hover {
    transform: translateY(-3px) rotate(1deg);
    box-shadow: 0 20px 48px rgba(0, 0, 0, 0.4), 0 0 35px ${({ theme }) => `${theme.primary}55`};
  }

  &:focus-visible, ${IconButton}:focus-visible, ${QuickAction}:focus-visible, ${SendButton}:focus-visible {
    outline: 2px solid ${({ theme }) => theme.primary};
    outline-offset: 3px;
  }

  @media (max-width: 640px) {
    width: 66px;
    height: 66px;
  }
`;

const LauncherIcon = styled(motion.span)`
  display: inline-flex;
  align-items: center;
  justify-content: center;
`;

const StatusDot = styled.span`
  position: absolute;
  right: 4px;
  bottom: 4px;
  width: 12px;
  height: 12px;
  border: 2px solid ${({ theme }) => theme.card};
  border-radius: 50%;
  background: #22c55e;
`;

const TypingCaret = styled.span`
  display: inline-block;
  width: 6px;
  height: 13px;
  margin-left: 2px;
  vertical-align: -2px;
  background: ${({ theme }) => theme.primary};
  animation: caret-blink 700ms steps(2, jump-none) infinite;

  @keyframes caret-blink {
    50% { opacity: 0; }
  }
`;

const AssistantText = ({ text, onProgress, animate = true }) => {
  const [visibleLength, setVisibleLength] = useState(() => (animate ? 0 : text.length));

  useEffect(() => {
    if (!animate) {
      setVisibleLength(text.length);
      return undefined;
    }

    setVisibleLength(0);
    const step = Math.max(1, Math.ceil(text.length / 55));
    const intervalId = window.setInterval(() => {
      setVisibleLength((currentLength) => {
        const nextLength = Math.min(text.length, currentLength + step);
        if (nextLength >= text.length) {
          window.clearInterval(intervalId);
        }
        return nextLength;
      });
    }, 18);

    return () => window.clearInterval(intervalId);
  }, [animate, text]);

  useEffect(() => {
    onProgress?.();
  }, [onProgress, visibleLength]);

  const isComplete = visibleLength >= text.length;

  return (
    <>
      {text.slice(0, visibleLength)}
      {!isComplete && <TypingCaret aria-hidden="true" />}
    </>
  );
};

const PortfolioAssistant = ({ isDarkTheme }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showNudge, setShowNudge] = useState(true);
  const [currentSection, setCurrentSection] = useState("About");
  const [messages, setMessages] = useState([
    {
      id: "welcome",
      role: "assistant",
      source: "welcome",
      text: "Hi! I’m Chiru’s portfolio assistant. Ask me about his work, skills, projects or how to get in touch.",
    },
  ]);
  const lastSection = useRef("About");
  const messageListRef = useRef(null);
  const hasInteracted = useRef(false);

  const keepMessagesAtBottom = useCallback(() => {
    window.requestAnimationFrame(() => {
      if (messageListRef.current) {
        messageListRef.current.scrollTop = messageListRef.current.scrollHeight;
      }
    });
  }, []);

  const info = sectionInfo[currentSection];
  const avatarState = isTyping ? "working" : info.avatarState;
  const modeLabel = "AI assistant · offline fallback ready";
  const latestAssistantMessageId = [...messages]
    .reverse()
    .find((message) => message.role === "assistant")?.id;

  const sectionIds = useMemo(() => Object.keys(sectionInfo), []);

  useEffect(() => {
    const updateSection = () => {
      const viewportLine = window.innerHeight * 0.38;
      const visibleSections = sectionIds
        .map((id) => ({ id, rect: document.getElementById(id)?.getBoundingClientRect() }))
        .filter(({ rect }) => rect && rect.top <= viewportLine && rect.bottom >= 100);
      const nextSection = visibleSections.length
        ? visibleSections[visibleSections.length - 1].id
        : window.scrollY < 360
          ? "About"
          : currentSection;

      if (nextSection !== lastSection.current) {
        lastSection.current = nextSection;
        setCurrentSection(nextSection);
        setShowNudge(true);
        if (isOpen && !hasInteracted.current) {
          setMessages((previous) => [
            ...previous.filter((message) => message.source !== "navigation"),
            {
              id: `section-${nextSection}-${Date.now()}`,
              role: "assistant",
              source: "navigation",
              text: sectionInfo[nextSection].transition,
            },
          ]);
        }
      }
    };

    updateSection();
    window.addEventListener("scroll", updateSection, { passive: true });
    window.addEventListener("resize", updateSection);
    return () => {
      window.removeEventListener("scroll", updateSection);
      window.removeEventListener("resize", updateSection);
    };
  }, [currentSection, isOpen, sectionIds]);

  useEffect(() => {
    keepMessagesAtBottom();
  }, [keepMessagesAtBottom, messages, isTyping]);

  const navigateTo = (target) => {
    document.getElementById(target)?.scrollIntoView({ behavior: "smooth", block: "start" });
    setShowNudge(false);
  };

  const submitQuestion = async (question) => {
    const trimmedQuestion = question.trim();
    if (!trimmedQuestion || isTyping) return;

    hasInteracted.current = true;
    setMessages((previous) => [
      ...previous,
      { id: `user-${Date.now()}`, role: "user", source: "user", text: trimmedQuestion },
    ]);
    setDraft("");
    setShowNudge(false);
    setIsTyping(true);

    const reply = await getReply(trimmedQuestion, currentSection);
    setMessages((previous) => [
      ...previous,
      { id: `assistant-${Date.now()}`, role: "assistant", source: "assistant", text: reply },
    ]);
    setIsTyping(false);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    submitQuestion(draft);
  };

  return (
    <AssistantRoot aria-live="polite">
      <AnimatePresence initial={false} mode="wait">
        {isOpen && (
          <Panel
            key="assistant-panel"
            aria-label="Portfolio AI assistant"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
          <PanelHeader>
            <HeaderIdentity>
              <AnimatePresence initial={false} mode="wait">
                <MiniAvatar
                  key={`${currentSection}-${avatarState}`}
                  initial={{ opacity: 0, scale: 0.7, rotate: -12 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  exit={{ opacity: 0, scale: 0.7, rotate: 12 }}
                  transition={{ duration: 0.22 }}
                >
                  <BotAvatar
                    type="clover"
                    size={36}
                    state={avatarState}
                    shading="fabric"
                    theme={isDarkTheme ? "dark" : "light"}
                    interactive
                    aria-label={`Portfolio assistant, ${info.mood}`}
                  />
                </MiniAvatar>
              </AnimatePresence>
              <div>
                <HeaderTitle>Chiru’s AI assistant</HeaderTitle>
                <HeaderStatus>{modeLabel}</HeaderStatus>
              </div>
            </HeaderIdentity>
            <IconButton type="button" aria-label="Close assistant" onClick={() => setIsOpen(false)}>
              <CloseRounded fontSize="small" />
            </IconButton>
          </PanelHeader>

          <AnimatePresence initial={false} mode="wait">
            <SectionContext
              key={currentSection}
              initial={{ opacity: 0, height: 0, y: -8 }}
              animate={{ opacity: 1, height: "auto", y: 0 }}
              exit={{ opacity: 0, height: 0, y: 8 }}
              transition={{ duration: 0.24, ease: "easeOut" }}
            >
              <ContextTop>
                <span>Viewing · {info.label}</span>
                <AnimatePresence initial={false} mode="wait">
                  <Mood
                    key={`${currentSection}-mood`}
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.18 }}
                  >
                    {info.mood} · {info.actionMood}
                  </Mood>
                </AnimatePresence>
              </ContextTop>
              <ContextText>{info.description}</ContextText>
            </SectionContext>
          </AnimatePresence>

          <MessageList ref={messageListRef}>
            <AnimatePresence initial={false}>
              {messages.map((message) => (
                <Message
                  key={message.id}
                  $role={message.role}
                  initial={{ opacity: 0, y: 10, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.97 }}
                  transition={{ duration: 0.22, ease: "easeOut" }}
                >
                  {message.role === "assistant" ? (
                    <AssistantText
                      text={message.text}
                      animate={message.id === latestAssistantMessageId}
                      onProgress={keepMessagesAtBottom}
                    />
                  ) : message.text}
                </Message>
              ))}
            </AnimatePresence>
            {isTyping && (
              <Typing $role="assistant" aria-label="Assistant is thinking">
                <span />
                <span />
                <span />
              </Typing>
            )}
          </MessageList>

          <QuickActions>
            {info.quickActions.map((action) => (
              <QuickAction key={action} type="button" onClick={() => submitQuestion(action)}>
                {action}
              </QuickAction>
            ))}
            <QuickAction type="button" onClick={() => navigateTo(info.action.target)}>
              {info.action.label}
            </QuickAction>
          </QuickActions>

          <Composer onSubmit={handleSubmit}>
            <Input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Ask about the portfolio..."
              aria-label="Ask the portfolio assistant"
            />
            <SendButton type="submit" aria-label="Send question" disabled={!draft.trim() || isTyping}>
              <SendRounded fontSize="small" />
            </SendButton>
          </Composer>
          </Panel>
        )}
      </AnimatePresence>

      <AnimatePresence initial={false} mode="wait">
        {!isOpen && showNudge && (
          <Nudge
            key={currentSection}
            type="button"
            initial={{ opacity: 0, y: 8, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.94 }}
            transition={{ duration: 0.2 }}
            onClick={() => { setIsOpen(true); setShowNudge(false); }}
          >
            <strong><AutoAwesomeRounded sx={{ fontSize: 14, verticalAlign: "-3px" }} /> {info.actionMood}</strong>
            <br />Ask me about {info.label.toLowerCase()}.
          </Nudge>
        )}
      </AnimatePresence>

      <Launcher
        type="button"
        aria-label={isOpen ? "Close portfolio assistant" : "Open portfolio assistant"}
        title={isOpen ? "Close portfolio assistant" : "Ask Chiru’s portfolio assistant"}
        animate={isOpen ? { y: 0, rotate: 0 } : avatarMotion[avatarState]}
        transition={{
          duration: isOpen ? 0.2 : avatarState === "sleeping" ? 4 : 2.2,
          repeat: isOpen ? 0 : Infinity,
          ease: "easeInOut",
        }}
        whileTap={{ scale: 0.92 }}
        onClick={() => { setIsOpen((previous) => !previous); setShowNudge(false); }}
      >
        <AnimatePresence initial={false} mode="wait">
          {isOpen ? (
            <LauncherIcon
              key="close-icon"
              initial={{ opacity: 0, scale: 0.5, rotate: -90 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.5, rotate: 90 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              aria-hidden="true"
            >
              <CloseRounded fontSize="large" />
            </LauncherIcon>
          ) : (
            <LauncherIcon
              key="bot-icon"
              initial={{ opacity: 0, scale: 0.5, rotate: 90 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.5, rotate: -90 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              <BotAvatar
                type="clover"
                size={64}
                state={avatarState}
                shading="fabric"
                theme={isDarkTheme ? "dark" : "light"}
                interactive
                aria-hidden="true"
              />
            </LauncherIcon>
          )}
        </AnimatePresence>
        {!isOpen && <StatusDot />}
      </Launcher>
    </AssistantRoot>
  );
};

export default PortfolioAssistant;
