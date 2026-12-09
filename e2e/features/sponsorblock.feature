@sponsorblock
Feature: SponsorBlock
  The fixture SponsorBlock marks 0:05–0:09 of every clip as a sponsor.

  Scenario: Sponsor segments are skipped with a toast
    Given a video is playing
    Then a skip toast says "Skipped sponsor"
    And playback passes 8 seconds

  Scenario: SponsorBlock can be turned off in Settings
    Given pipe is set up with the fixture instance
    When I open "/settings"
    And I toggle the switch "SponsorBlock"
    And I open "/watch?v=gar4U3n-ILY"
    Then the video starts playing
    And playback passes 6 seconds
    And I do not see "Skipped sponsor"
