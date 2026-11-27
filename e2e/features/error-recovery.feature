@error-recovery
Feature: Recovery from a stream that fails to load
  A stream whose URLs are dead is re-resolved once and then reported, so the
  mini player never sits silently at 0:00. Play retries with a fresh URL.

  Scenario: A dead stream reports itself instead of freezing
    Given pipe is set up with the fixture instance
    When I open "/watch/dead-stream"
    And I click "Play"
    Then the player phase becomes "failed"
    And the mini player status says "Couldn't play. Tap play to retry."
