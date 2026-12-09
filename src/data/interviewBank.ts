import { InterviewQA } from '../types/atlas';
import { springSecurityLessons } from './lessons';

export interface InterviewBankItem extends InterviewQA {
  topicId: string;
  topicLabel: string;
}

const extraQuestions: InterviewBankItem[] = [
  {
    id: 'iq-extra-1',
    topicId: 'filter-chain-architecture',
    topicLabel: 'Filter Chain & Boot 3',
    question: 'Why did Spring Security 6 deprecate WebSecurityConfigurerAdapter and remove antMatchers()?',
    difficulty: 'Mid',
    frequency: 'Very High',
    plainEnglishAnswer:
      'WebSecurityConfigurerAdapter forced inheritance-based config where overriding two different configure() methods was confusing. Spring Security 6 moved to pure component-based composition: you declare SecurityFilterChain @Bean methods using a clean Lambda DSL, which also makes multiple security chains trivial. antMatchers()/mvcMatchers() were unified into requestMatchers(), which automatically uses the safest MVC-aware matcher when Spring MVC is present.',
    seniorDepth:
      'Explain the security vulnerability behind old antMatchers() vs mvcMatchers(): antMatchers("/admin") wouldn’t match "/admin/" or "/admin.json" in some MVC setups, causing auth bypasses! PathPatternRequestMatcher / MvcRequestMatcher closes that gap.',
    followUpTrap:
      'Follow-up: "What about authorizeRequests() vs authorizeHttpRequests()?" -> authorizeHttpRequests() uses the faster AuthorizationFilter + AuthorizationManager instead of legacy FilterSecurityInterceptor + AccessDecisionManager.',
  },
  {
    id: 'iq-extra-2',
    topicId: 'filter-chain-architecture',
    topicLabel: 'Filter Chain & Boot 3',
    question: 'Should you exclude /actuator/health or static assets using WebSecurityCustomizer.ignoring() or permitAll()?',
    difficulty: 'Senior',
    frequency: 'High',
    plainEnglishAnswer:
      'Prefer .requestMatchers("/actuator/health").permitAll() inside SecurityFilterChain! Using web.ignoring() removes the ENTIRE Spring Security filter chain for that URL, which also disables StrictHttpFirewall and security response headers (X-Content-Type-Options, Cache-Control, X-Frame-Options).',
    seniorDepth:
      'Static assets in Spring Security 6 even emit a startup WARN log if you pass them to WebSecurityCustomizer.ignoring(), explicitly advising permitAll().',
    followUpTrap:
      'Follow-up: "When IS ignoring() acceptable?" -> Rarely, and only if you have extreme throughput on static CDN-like files and explicitly accept bypassing all security headers.',
  },
  {
    id: 'iq-extra-3',
    topicId: 'stateless-jwt-auth',
    topicLabel: 'JWT & Session Security',
    question: 'What is the "alg: none" / key confusion JWT attack and how do you prevent it in Spring Boot?',
    difficulty: 'Staff',
    frequency: 'Medium',
    plainEnglishAnswer:
      'Early JWT libraries trusted the "alg" field in the untrusted JWT header! An attacker could either change "alg" to "none" and strip the signature, or switch RS256 (asymmetric) to HS256 (symmetric) and sign the forged token using the server’s publicly known RSA public key as the HMAC secret!',
    seniorDepth:
      'Never inspect the header’s alg to pick verification mode. Hardcode the expected algorithm (e.g., SignatureAlgorithm.RS256 or JWSAlgorithm.RS256) on your JwtDecoder / JwtParserBuilder, or use Spring’s NimbusJwtDecoder which enforces JWS algorithm pinning.',
    followUpTrap:
      'Follow-up: "Does encrypting or signing a JWT hide user roles from the client?" -> NO! Standard JWS JWTs are only Base64URL-encoded (anyone can decode payload). Never put secrets/passwords inside JWT claims; use JWE only if payload confidentiality is required.',
  },
  {
    id: 'iq-extra-4',
    topicId: 'oauth2-oidc-resource-server',
    topicLabel: 'OAuth2 & Microservices',
    question: 'In a microservice architecture, how should Service A call Service B on behalf of the logged-in user?',
    difficulty: 'Staff',
    frequency: 'High',
    plainEnglishAnswer:
      'There are two common patterns: (1) Token Relay — Service A forwards the user’s Bearer JWT to Service B (simple, preserves end-user identity/auditing, though watch audience validation). (2) OAuth 2.0 Token Exchange (RFC 8693) or Client Credentials for background service-to-service jobs where no user is present.',
    seniorDepth:
      'With Spring WebClient / RestClient, you can propagate the incoming Bearer token cleanly or use OAuth2AuthorizedClientManager for client_credentials machine-to-machine tokens with automatic token caching & refresh.',
    followUpTrap:
      'Follow-up: "What if Service A uses @Async before calling Service B?" -> ThreadLocal loses the JwtAuthenticationToken unless you wrap the Executor with DelegatingSecurityContextAsyncTaskExecutor!',
  },
  {
    id: 'iq-extra-5',
    topicId: 'security-context-threadlocal',
    topicLabel: 'Concurrency & Virtual Threads',
    question: 'How does Spring Security behave with Java 21 Virtual Threads (spring.threads.virtual.enabled=true)?',
    difficulty: 'Senior',
    frequency: 'High',
    plainEnglishAnswer:
      'Virtual threads still support ThreadLocal, so SecurityContextHolder works normally for each HTTP request running on a virtual thread. However, because millions of virtual threads can exist, you should NEVER cache heavy objects in ThreadLocal, and spawning child virtual threads (e.g. StructuredTaskScope or Executors.newVirtualThreadPerTaskExecutor()) still loses SecurityContext unless wrapped with DelegatingSecurityContextExecutor!',
    seniorDepth:
      'Also watch out for synchronized blocks inside custom filters or PasswordEncoder/DB drivers pinning carrier threads, though BCrypt is CPU-bound rather than I/O-blocking.',
    followUpTrap:
      'Follow-up: "How do you test @PreAuthorize and SecurityFilterChain without booting the whole server?" -> Use @WebMvcTest + MockMvc with SecurityMockMvcRequestPostProcessors.jwt() or @WithMockUser!',
  },
];

export const allInterviewQuestions: InterviewBankItem[] = [
  ...springSecurityLessons.flatMap((lesson) =>
    lesson.interviewQuestions.map((iq) => ({
      ...iq,
      topicId: lesson.id,
      topicLabel: lesson.shortTitle,
    }))
  ),
  ...extraQuestions,
];
